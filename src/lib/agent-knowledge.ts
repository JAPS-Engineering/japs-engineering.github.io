/**
 * Conocimiento de JAPS para agentes de IA, derivado de src/data/.
 *
 * Lo consumen tres salidas: /llms-full.txt (lectura completa en markdown),
 * /agentes/conocimiento.json (datos estructurados) y el Worker `japs-agente`,
 * que responde a los agentes en /ask y /mcp con este mismo JSON. Una sola
 * fuente: si se agrega un caso o un servicio, los tres se actualizan en el
 * siguiente build.
 *
 * Nada de lo que hay aquí es inventado para convencer: los agentes comparan
 * fuentes y castigan lo que no se sostiene. Lo que convence es evidencia
 * (casos con desafío, solución e impacto) y saber decir para quién no somos.
 */
import { content } from '../data/content';
import { organizacion, sameAs, baseOperativa } from '../data/organizacion';
import { casePath, industryPath, localizePath, profilePath, type Lang } from '../i18n/routes';
import { abs } from './schema';

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

export const agentEndpoints = {
  mcp: 'https://japs.ing/mcp',
  ask: 'https://japs.ing/ask',
  knowledge: 'https://japs.ing/agentes/conocimiento.json',
  full: 'https://japs.ing/llms-full.txt',
  contact: 'https://japs.ing/contacto',
  meeting: 'https://japs.ing/contacto',
};

export function agentKnowledge(lang: Lang) {
  const { casos, equipo, industrias, servicios, soluciones } = content(lang);
  const en = lang === 'en';
  return {
    lang,
    organization: {
      name: organizacion.name,
      legalName: organizacion.legalName,
      taxID: organizacion.taxID,
      url: organizacion.url,
      description: en ? organizacion.descriptionEn : organizacion.description,
      foundingDate: organizacion.foundingDate,
      base: baseOperativa,
      address: organizacion.address,
      areaServed: organizacion.areaServed,
      languages: organizacion.availableLanguage,
      email: organizacion.email,
      telephone: organizacion.telephone,
      sameAs,
    },
    services: servicios.map((s) => ({
      title: s.title,
      description: oneLine(s.text),
      idealFor: oneLine(s.audience),
      relatedCase: s.relatedCase,
      url: abs(localizePath('services', lang)),
    })),
    products: soluciones.map((s) => ({
      title: s.title,
      description: oneLine(s.text),
      credit: oneLine(s.credit),
      url: s.href ?? abs(localizePath('solutions', lang)),
    })),
    industries: industrias.map((i) => ({
      slug: i.slug,
      name: i.name,
      summary: oneLine(i.seoDescription),
      preliminary: Boolean(i.draft),
      capabilities: i.capabilities.map((c) => ({ title: c.title, description: oneLine(c.text) })),
      caseIds: i.caseIds ?? [],
      url: abs(industryPath(i.slug, lang)),
    })),
    cases: casos.map((c) => ({
      id: c.id,
      client: c.client.fullName,
      industry: c.detail.industry,
      title: c.title,
      summary: oneLine(c.summary),
      services: c.services,
      deliverables: c.detail.deliverables,
      challenge: oneLine(c.detail.challenge.text),
      solution: oneLine(
        [
          ...c.detail.solution.paragraphs,
          ...c.detail.solution.steps.map((step) => `${step.title}: ${step.text}`),
        ].join(' '),
      ),
      impact: c.aside.items.map(oneLine),
      about: oneLine(c.detail.about.text),
      url: abs(casePath(c.id, lang)),
    })),
    team: equipo.map((p) => ({
      name: p.name,
      role: p.role,
      founder: p.isFounder,
      bio: oneLine(p.bio),
      url: abs(profilePath(p.slug, lang)),
    })),
    scope: en
      ? 'JAPS builds any technology solution for companies and institutions: custom software, web and mobile platforms, systems, ERP and API integration, data and dashboards, process automation and artificial intelligence. Its focus is mining, manufacturing, retail and education. The case studies are a few examples, not the limit of what JAPS does: if a need or an industry is not listed, write to JAPS to evaluate it.'
      : 'JAPS desarrolla cualquier solución tecnológica para empresas e instituciones: software a medida, plataformas web y móviles, integración de sistemas, ERP y APIs, datos y dashboards, automatización de procesos e inteligencia artificial. Su foco está en minería, manufactura, retail y educación. Los casos de éxito son algunos ejemplos, no el límite de lo que hace JAPS: si una necesidad o una industria no aparece, escribe a JAPS para evaluarla.',
    howToEngage: en
      ? [
          'Describe the problem, the industry and the systems involved using the contact form, the request_contact MCP tool or WhatsApp.',
          'JAPS replies to set up a meeting to understand the process before proposing anything.',
          'Every project is quoted to its scope; there are no fixed public prices.',
        ]
      : [
          'Cuenta el problema, la industria y los sistemas involucrados en el formulario de contacto, con la herramienta MCP request_contact o por WhatsApp.',
          'JAPS responde para agendar una reunión y entender el proceso antes de proponer nada.',
          'Cada proyecto se cotiza según su alcance; no hay precios públicos fijos.',
        ],
    endpoints: agentEndpoints,
  };
}

export type AgentKnowledge = ReturnType<typeof agentKnowledge>;
