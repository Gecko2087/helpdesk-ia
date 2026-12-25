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
