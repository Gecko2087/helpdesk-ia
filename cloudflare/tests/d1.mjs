// Minimal D1 stand-in over node:sqlite, in memory. Covers only what the Worker uses.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';

export function openDatabase(migrations) {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys=ON');
  for (const name of readdirSync(migrations).filter(file => file.endsWith('.sql')).sort()) {
    database.exec(readFileSync(new URL(name, migrations), 'utf8'));
  }
  const execute = (sql, values) => {
    const statement = database.prepare(sql);
    const before = database.prepare('SELECT total_changes() AS n').get().n;
    const results = statement.all(...values);
    return { results, meta: { changes: database.prepare('SELECT total_changes() AS n').get().n - before } };
  };
  const prepare = (sql, values = []) => ({
    bind: (...next) => prepare(sql, next),
    first: async () => execute(sql, values).results[0] ?? null,
    all: async () => execute(sql, values),
    run: async () => execute(sql, values),
    now: () => execute(sql, values),
  });
  return {
    prepare: sql => prepare(sql),
    async batch(statements) {
      database.exec('BEGIN');
      try { const results = statements.map(item => item.now()); database.exec('COMMIT'); return results; }
      catch (error) { database.exec('ROLLBACK'); throw error; }
    },
  };
}
