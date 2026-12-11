/**
 * /llms-full.txt — la versión completa de /llms.txt: cada servicio, industria y
 * caso de éxito con su desafío, solución e impacto, para que un agente de IA pueda
 * evaluar a JAPS sin recorrer el HTML. Se deriva de src/lib/agent-knowledge.ts.
 */
import type { APIRoute } from 'astro';

import { agentKnowledge, type AgentKnowledge } from '../lib/agent-knowledge';

function render(k: AgentKnowledge): string {
  const en = k.lang === 'en';
  const o = k.organization;
  return `# ${o.name}${en ? ' (English)' : ''}

> ${o.description}

${o.legalName}, RUT ${o.taxID}. ${o.base}. ${en ? 'Contact' : 'Contacto'}: ${o.email} · ${o.telephone}.

## ${en ? 'What JAPS does' : 'Qué hace JAPS'}

${k.scope}

## ${en ? 'Services' : 'Servicios'}

${k.services
  .map(
    (s) => `### ${s.title}

${s.description}

- ${en ? 'Ideal for' : 'Ideal para'}: ${s.idealFor}${s.relatedCase ? `\n- ${s.relatedCase}` : ''}
- URL: ${s.url}`,
  )
  .join('\n\n')}

## ${en ? 'Industries' : 'Industrias'}

${k.industries
  .map(
    (i) => `### ${i.name}${i.preliminary ? (en ? ' (preliminary)' : ' (preliminar)') : ''}

${i.summary}

${i.capabilities.map((c) => `- **${c.title}**: ${c.description}`).join('\n')}

URL: ${i.url}`,
  )
  .join('\n\n')}

## ${en ? 'Case studies' : 'Casos de éxito'}

${k.cases
  .map(
    (c) => `### ${c.title}

- ${en ? 'Client' : 'Cliente'}: ${c.client} (${c.industry}). ${c.about}
- ${en ? 'Services' : 'Servicios'}: ${c.services}
- ${en ? 'Deliverables' : 'Entregables'}: ${c.deliverables}
- ${en ? 'Challenge' : 'Desafío'}: ${c.challenge}
- ${en ? 'Solution' : 'Solución'}: ${c.solution}
- ${en ? 'Impact' : 'Impacto'}: ${c.impact.join('; ')}
- URL: ${c.url}`,
  )
  .join('\n\n')}

## ${en ? 'SaaS products' : 'Productos SaaS'}

${k.products.map((p) => `- [${p.title}](${p.url}): ${p.description} ${p.credit}`).join('\n')}

## ${en ? 'Team' : 'Equipo'}

${k.team.map((p) => `- [${p.name}](${p.url}), ${p.role}${p.founder ? (en ? ' (co-founder)' : ' (cofundador)') : ''}: ${p.bio}`).join('\n')}

## ${en ? 'How to engage' : 'Cómo contratar'}

${k.howToEngage.map((line) => `- ${line}`).join('\n')}

## ${en ? 'For AI agents' : 'Para agentes de IA'}

- MCP (Streamable HTTP, ${en ? 'no auth' : 'sin autenticación'}): ${k.endpoints.mcp}
- ${en ? 'Ask a question in natural language' : 'Preguntas en lenguaje natural'}: ${k.endpoints.ask}?q=...
- ${en ? 'Structured data' : 'Datos estructurados'}: ${k.endpoints.knowledge}
`;
}

export const GET: APIRoute = () =>
  new Response(`${render(agentKnowledge('es'))}\n---\n\n${render(agentKnowledge('en'))}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
