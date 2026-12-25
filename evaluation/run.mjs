// Compares fixed rules and language models on the same sixty tickets.
//   node evaluation/run.mjs                      rules only, no network
//   node evaluation/run.mjs <model> [<model>…]   also calls Workers AI (spends the account's daily allowance)
// Needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN when a model is given.
import { readFileSync, writeFileSync } from 'node:fs';
import { analyzeTicketDemo } from '../server/src/services/ai.service.js';
import { calculatePriority } from '../server/src/utils/calculatePriority.js';
import { buildRequest, readAnswer } from '../shared/triage-model.js';

const here = name => new URL(name, import.meta.url);
const tickets = JSON.parse(readFileSync(here('./tickets.json')));
const order = ['low', 'medium', 'high', 'critical'];
const plain = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();

async function ask(model, ticket) {
  const started = Date.now();
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${model}`, {
    method: 'POST', signal: AbortSignal.timeout(30000),
    headers: { Authorization: 'Bearer ' + process.env.CLOUDFLARE_API_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(buildRequest({ ...ticket, requesterArea: 'Operaciones' })),
  });
  const body = await response.json();
  const base = { ms: Date.now() - started, usage: body.result?.usage };
  try {
    if (!body.success) throw new Error(JSON.stringify(body.errors).slice(0, 200));
    return { ...base, ...readAnswer(body.result) };
  } catch (error) { return { ...base, error: error.message }; }
}

function score(name, answers) {
  const n = tickets.length;
  const rows = tickets.map((ticket, index) => {
    const { category, impact, urgency, evidence = [], error } = answers[index];
    const wanted = calculatePriority(ticket.expected.impact, ticket.expected.urgency);
    const got = error ? null : calculatePriority(impact, urgency);
    const source = plain(ticket.title + '\n' + ticket.description);
    const quotes = evidence.map(item => typeof item === 'string' ? item : item.text);
    return { id: ticket.id, kind: ticket.kind, category, impact, urgency, priority: got, expectedPriority: wanted, error,
      categoryOk: category === ticket.expected.category, priorityOk: got === wanted,
      missed: ['high', 'critical'].includes(wanted) && !['high', 'critical'].includes(got),
      falseAlarm: ['low', 'medium'].includes(wanted) && ['high', 'critical'].includes(got),
      far: got ? Math.abs(order.indexOf(got) - order.indexOf(wanted)) > 1 : true,
      quotes: quotes.length, invented: quotes.filter(quote => !source.includes(plain(quote))).length };
  });
  const count = key => rows.filter(row => row[key]).length;
  const urgent = rows.filter(row => ['high', 'critical'].includes(row.expectedPriority)).length;
  const kinds = [...new Set(rows.map(row => row.kind))].map(kind => {
    const group = rows.filter(row => row.kind === kind);
    return { kind, total: group.length, category: group.filter(row => row.categoryOk).length, priority: group.filter(row => row.priorityOk).length };
  });
  const times = answers.map(answer => answer.ms).filter(Boolean).sort((a, b) => a - b);
  return { name, total: n, category: count('categoryOk'), priority: count('priorityOk'), both: rows.filter(row => row.categoryOk && row.priorityOk).length,
    urgent, missedUrgent: count('missed'), notUrgent: n - urgent, falseAlarms: count('falseAlarm'), farOff: count('far'), failed: count('error'),
    quotes: rows.reduce((sum, row) => sum + row.quotes, 0), inventedQuotes: rows.reduce((sum, row) => sum + row.invented, 0),
    medianMs: times[times.length >> 1] ?? null, neurons: Math.round(answers.reduce((sum, answer) => sum + (answer.usage?.neurons ?? 0), 0)) || null, kinds, rows };
}

const results = [score('reglas', tickets.map(ticket => analyzeTicketDemo({ title: ticket.title, description: ticket.description })))];
results.push(...await Promise.all(process.argv.slice(2).map(async model => {
  const answers = [];
  const pending = tickets.map((ticket, index) => [ticket, index]);
  await Promise.all(Array.from({ length: 5 }, async () => {
    while (pending.length) { const [ticket, index] = pending.shift(); answers[index] = await ask(model, ticket); }
  }));
  return score(model, answers);
})));
for (const { rows, kinds, ...summary } of results) { console.log(summary); console.table(kinds); }
if (process.argv.length > 2) {
  const date = new Date().toISOString().slice(0, 10);
  writeFileSync(here('./results.json'), JSON.stringify({ date, tickets: tickets.length, results }, null, 1) + '\n');
}
