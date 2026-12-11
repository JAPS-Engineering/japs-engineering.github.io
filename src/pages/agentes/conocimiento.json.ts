/**
 * /agentes/conocimiento.json — lo mismo que /llms-full.txt, en datos.
 * Lo leen los agentes que prefieren JSON y el Worker `japs-agente` (/ask, /mcp).
 */
import type { APIRoute } from 'astro';

import { agentKnowledge } from '../../lib/agent-knowledge';

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ es: agentKnowledge('es'), en: agentKnowledge('en') }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
