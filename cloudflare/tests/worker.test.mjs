import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
import { openDatabase } from './d1.mjs';

const origin = 'https://demo.test';
const setup = () => {
  const env = { DB: openDatabase(new URL('../migrations/', import.meta.url)) };
  const call = (path, { method = 'GET', cookie, body, from = origin } = {}) => worker.fetch(new Request(origin + path, {
    method, headers: { Origin: from, ...(cookie && { Cookie: cookie }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  }), env);
  const enter = async () => (await call('/api/demo/session', { method: 'POST' })).headers.get('Set-Cookie').split(';')[0];
  return { env, call, enter };
};
const list = async (call, cookie) => (await (await call('/api/tickets', { cookie })).json()).data;

test('cada visitante tiene sus propios tickets', async () => {
  const { call, enter } = setup();
  const [ana, beto] = [await enter(), await enter()];
  const [ticket] = await list(call, ana);
  assert.equal((await call('/api/tickets/' + ticket.id, { cookie: beto })).status, 404);
  assert.equal((await call(`/api/tickets/${ticket.id}/status`, { method: 'PATCH', cookie: beto, body: { status: 'closed' } })).status >= 400, true);
  assert.equal((await list(call, ana)).find(item => item.id === ticket.id).status, ticket.status);
});
test('cambiar la prioridad deja el motivo y los valores anteriores', async () => {
  const { call, enter } = setup();
  const cookie = await enter();
  const [ticket] = await list(call, cookie);
  const response = await call(`/api/tickets/${ticket.id}/priority`, { method: 'PATCH', cookie, body: { impact: 'high', urgency: 'high', reason: 'Afecta a todo el equipo' } });
  assert.equal(response.status, 200);
  const event = (await response.json()).data.events.find(item => item.type === 'priority_reviewed');
  assert.equal(event.details.before.impact, 'medium');
  assert.equal(event.details.reason, 'Afecta a todo el equipo');
});
test('recargar conserva la sesión y no gasta otro cupo', async () => {
  const { env, call, enter } = setup();
  const cookie = await enter();
  assert.equal((await call('/api/demo/session', { method: 'POST', cookie })).status, 200);
  assert.equal((await env.DB.prepare('SELECT sessions FROM DemoBudget').first()).sessions, 1);
});
test('rechaza otro origen, sesiones vencidas y el cupo diario agotado', async () => {
  const { env, call, enter } = setup();
  assert.equal((await call('/api/demo/session', { method: 'POST', from: 'https://otro.test' })).status, 403);
  const cookie = await enter();
  await env.DB.prepare("UPDATE Sandbox SET expiresAt='2000-01-01'").run();
  assert.equal((await call('/api/tickets', { cookie })).status, 401);
  await env.DB.prepare('UPDATE DemoBudget SET sessions=400').run();
  assert.equal((await call('/api/demo/session', { method: 'POST' })).status, 429);
});

const ticket = { title: 'No puedo ingresar al CRM', description: 'El sistema indica usuario bloqueado y no puedo trabajar.', requesterName: 'Demo', requesterArea: 'Ventas', sourceChannel: 'email', impact: 'medium', urgency: 'medium' };
const answer = { evidence: ['usuario bloqueado', 'frase inventada'], category: 'Accesos y usuarios', impact: 'medium', urgency: 'high', summary: 'Cuenta bloqueada.', possibleCause: 'Falta confirmar.', responsibleArea: 'Mesa de ayuda', suggestedSteps: ['Verificar'], suggestedReply: 'Hola.', missingInfo: [] };
const withModel = content => {
  const context = setup();
  context.env.AI = { calls: [], async run(...args) { this.calls.push(args); return { choices: [{ message: { content: typeof content === 'string' ? content : JSON.stringify(content) } }] }; } };
  return context;
};
const analyze = async ({ call, enter }) => (await (await call('/api/tickets/analyze', { method: 'POST', cookie: await enter(), body: ticket })).json()).data;

test('el modelo propone, el servidor calcula la prioridad y descarta citas inventadas', async () => {
  const data = await analyze(withModel({ ...answer, priority: 'low' }));
  assert.equal(data.provider, 'workers-ai');
  assert.equal(data.priority, 'high');
  assert.deepEqual(data.evidence.map(item => item.text), ['usuario bloqueado']);
});
test('una respuesta inválida del modelo deja paso a las reglas y lo avisa', async () => {
  for (const content of ['OK', { ...answer, category: 'Inventada' }, { ...answer, urgency: 'critical' }]) {
    const data = await analyze(withModel(content));
    assert.equal(data.provider, 'demo');
    assert.match(data.warning, /Respondieron las reglas/);
  }
});
test('con el cupo diario agotado no se llama al modelo', async () => {
  const context = withModel(answer);
  await context.env.DB.prepare('INSERT INTO DemoBudget(id,analyses) VALUES (?,200)').bind(new Date().toISOString().slice(0, 10)).run();
  assert.equal((await analyze(context)).provider, 'demo');
  assert.equal(context.env.AI.calls.length, 0);
});
test('el ticket viaja como dato, separado de las instrucciones', async () => {
  const context = withModel(answer);
  await analyze(context);
  const [, { messages }] = context.env.AI.calls[0];
  assert.deepEqual(messages.map(message => message.role), ['system', 'user']);
  assert.equal(messages[0].content.includes(ticket.title), false);
  assert.equal(JSON.parse(messages[1].content).titulo, ticket.title);
});
