/**
 * Fecha de última modificación real de cada página, sacada de git.
 *
 * La usan el sitemap (`<lastmod>`) y el JSON-LD (`dateModified`). Google y los
 * motores generativos solo confían en `lastmod` si es verificablemente cierto,
 * así que no vale la fecha del build: una página cuyo contenido no cambió no
 * puede declarar que cambió hoy.
 *
 * Cómo se calcula: desde el archivo de src/pages que sirve la ruta se recorren
 * sus imports locales y se queda con los archivos de contenido (pages, views,
 * data y content). La fecha es el commit más reciente que tocó alguno de ellos.
 * Los componentes, layouts y estilos quedan fuera a propósito: un cambio en el
 * pie de página no es un cambio del contenido de veinte páginas.
 *
 * Sin historial completo (clon superficial) o sin git, devuelve `undefined` y
 * el campo simplemente no se emite. Vale más callar una fecha que inventarla.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = process.cwd();
const PAGES = join(ROOT, 'src/pages');
const CONTENT_DIRS = ['src/pages/', 'src/views/', 'src/data/', 'src/content/'];
const EXTENSIONS = ['', '.ts', '.astro', '.mjs', '.js', '.md', '/index.ts', '/index.astro'];

let gitUsable: boolean | undefined;
function canUseGit(): boolean {
  if (gitUsable !== undefined) return gitUsable;
  try {
    const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: ROOT, encoding: 'utf8' }).trim();
    gitUsable = shallow === 'false';
  } catch {
    gitUsable = false;
  }
  return gitUsable;
}

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

/** Archivo de src/pages que genera la ruta: estático primero, luego dinámico. */
export function pageFile(pathname: string): string | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const segments = clean === '/' ? [] : clean.slice(1).split('/');
  const base = join(PAGES, ...segments);
  for (const candidate of [`${base}.astro`, `${base}.md`, join(base, 'index.astro'), join(base, 'index.md')]) {
    if (isFile(candidate)) return candidate;
  }
  if (segments.length === 0) return undefined;
  const parent = join(PAGES, ...segments.slice(0, -1));
  if (!existsSync(parent)) return undefined;
  const dynamic = readdirSync(parent).find((name) => /^\[[^\]]+\]\.(astro|md)$/.test(name));
  return dynamic ? join(parent, dynamic) : undefined;
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\s*['"](\.{1,2}\/[^'"]+)['"]/g;

function resolveImport(from: string, spec: string): string | undefined {
  const target = resolve(dirname(from), spec);
  for (const ext of EXTENSIONS) {
    if (isFile(target + ext)) return target + ext;
  }
  return undefined;
}

/** El archivo de la página y todo lo que importa, transitivamente. */
function dependencies(entry: string): Set<string> {
  const seen = new Set<string>();
  const stack = [entry];
  while (stack.length > 0) {
    const file = stack.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(IMPORT)) {
      const dep = resolveImport(file, match[1] ?? match[2]);
      if (dep && dep.startsWith(join(ROOT, 'src'))) stack.push(dep);
    }
  }
  return seen;
}

const cache = new Map<string, string | undefined>();

/** Fecha ISO 8601 (con zona) del último commit que tocó el contenido de la ruta. */
export function lastModified(pathname: string): string | undefined {
  if (!canUseGit()) return undefined;
  const entry = pageFile(pathname);
  if (!entry) return undefined;
  if (cache.has(entry)) return cache.get(entry);

  const files = [...dependencies(entry)]
    .map((file) => relative(ROOT, file))
    .filter((file) => CONTENT_DIRS.some((dir) => file.startsWith(dir)));
  let date: string | undefined;
  try {
    date = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...files], { cwd: ROOT, encoding: 'utf8' }).trim() || undefined;
  } catch {
    date = undefined;
  }
  cache.set(entry, date);
  return date;
}
