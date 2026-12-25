import { useState } from "react";
import tickets from "../../evaluation/tickets.json";
import results from "../../evaluation/results.json";
import { calculatePriority } from "../../server/src/utils/calculatePriority.js";
import { getLang, t } from "./i18n.js";
import { translate } from "./lib.js";

const names = { reglas: "Reglas fijas", "@cf/google/gemma-4-26b-a4b-it": "Gemma 4 26B", "@cf/openai/gpt-oss-20b": "gpt-oss 20B" };
const kinds = { claro: "Caso claro", "negación": "Dice que ya se resolvió", "engañoso": "Palabras que confunden", tono: "Tono que no coincide", incompleto: "Faltan datos", "instrucción": "Intenta darle órdenes a la IA" };
const model = results.results[1];
const rows = [["Acertó la prioridad", "priority", "total"], ["Acertó la categoría", "category", "total"], ["Dejó pasar un caso urgente", "missedUrgent", "urgent"], ["Dio una falsa alarma", "falseAlarms", "notUrgent"]];
const wrong = row => !row.priorityOk || !row.categoryOk;

export function Evaluation() {
  const [all, setAll] = useState(false);
  const shown = model.rows.filter(row => all || wrong(row));
  return (
    <section className="evaluation">
      <h2>{t("Cuánto acierta")}</h2>
      <p>{t("Son {n} tickets ficticios en español. La respuesta esperada de cada uno quedó escrita antes de consultar a los modelos.", { n: results.tickets })}</p>
      <div className="score-scroll" tabIndex={0} role="region" aria-label={t("Resultados de la evaluación")}>
        <table className="score-table">
          <thead><tr><td />{results.results.map(result => <th key={result.name} scope="col">{t(names[result.name])}</th>)}</tr></thead>
          <tbody>{rows.map(([label, key, total]) => (
            <tr key={key}><th scope="row">{t(label)}</th>{results.results.map(result => (
              <td key={result.name}><span>{t("{a} de {b}", { a: result[key], b: result[total] })}</span>
                <i aria-hidden="true" style={{ "--size": result[key] / result[total] }} data-bad={/missed|false/.test(key) || undefined} /></td>
            ))}</tr>
          ))}</tbody>
        </table>
      </div>
      <p>{t("Las reglas parten de impacto y urgencia medios porque nadie los cargó. Con una persona que los elige, aciertan más. gpt-oss devolvió {n} respuestas que no se pudieron leer y cuentan como error.", { n: results.results[2].failed })}</p>
      <h3>{t(all ? "Los {n} casos de Gemma" : "Los {n} casos en que Gemma no coincidió", { n: shown.length })}</h3>
      <button type="button" className="button button-quiet" aria-pressed={all} onClick={() => setAll(!all)}>{t(all ? "Ver solo los desacuerdos" : "Ver todos los casos")}</button>
      <ul className="eval-cases">{shown.map(row => {
        const ticket = tickets[row.id - 1];
        const { category, impact, urgency } = ticket.expected;
        return (
          <li key={row.id} className={`spiked paper-${row.priority}`}>
            <strong lang="es">{ticket.title}</strong><small>{t(kinds[ticket.kind])}</small>
            <p lang="es">{ticket.description}</p>
            <p>{t("Esperado: {priority}, {category}.", { priority: translate(calculatePriority(impact, urgency)).toLowerCase(), category: translate(category) })}<br />
              {t("Gemma: {priority}, {category}.", { priority: translate(row.priority).toLowerCase(), category: translate(row.category) })}</p>
          </li>
        );
      })}</ul>
      <p className="small">{t("Medido el {date} con el mismo texto de instrucciones que usa esta demo. Es una muestra chica y escrita para probar: no predice el resultado con tickets reales.", { date: new Date(results.date + "T12:00").toLocaleDateString(getLang(), { day: "numeric", month: "long", year: "numeric" }) })}</p>
    </section>
  );
}
