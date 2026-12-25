import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { examplesEn } from '../../shared/demo-examples.js';
import { seedCategories, seedTickets } from '../../cloudflare/seed.mjs';
import { analyzeTicketDemo } from '../../server/src/services/ai.service.js';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const source = read('./i18n.js');
const keys = new Map([...source.matchAll(/"((?:[^"\\]|\\.)*)":\s*"((?:[^"\\]|\\.)*)"/g)].map(match => [match[1], match[2]]));

test('todo texto que pasa por t() tiene versión en inglés', () => {
  const missing = [];
  for (const name of readdirSync(new URL('.', import.meta.url)).filter(file => /\.jsx?$/.test(file) && file !== 'i18n.js')) {
    for (const [, call] of read('./' + name).matchAll(/\bt\(((?:[^()"]|"[^"]*")*)/g)) {
      for (const [, text] of call.replace(/, \{.*$/, '').matchAll(/"([^"]+)"/g)) if (!keys.has(text) && !/^(en|es|accepted|workers-ai)$/.test(text)) missing.push(`${name}: ${text}`);
    }
  }
  assert.deepEqual(missing, []);
});
test('los tickets y categorías iniciales tienen versión en inglés', () => {
  for (const seed of seedTickets) assert.ok(keys.has(seed.title) && keys.has(seed.description), seed.title);
  for (const [, , , description] of seedCategories) assert.ok(keys.has(description), description);
});
test('las reglas en inglés dan el mismo triaje que en español', () => {
  for (const seed of seedTickets) {
    const base = { impact: 'medium', urgency: 'medium' };
    const es = analyzeTicketDemo({ ...base, title: seed.title, description: seed.description });
    const en = analyzeTicketDemo({ ...base, language: 'en', title: keys.get(seed.title), description: keys.get(seed.description) });
    assert.deepEqual([en.category, en.priority], [es.category, es.priority], seed.title);
  }
  assert.equal(analyzeTicketDemo({ ...examplesEn[0], language: 'en' }).category, 'CRM o sistema interno');
  assert.equal(analyzeTicketDemo({ title: 'The red light is on', description: 'A small red light on my desk phone.', language: 'en' }).category, 'Otro');
});
