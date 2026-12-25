import { Evaluation } from "./Evaluation.jsx";
import { t } from "./i18n.js";
import { isDone, priorities, translate } from "./lib.js";
import { Priority } from "./parts.jsx";

const count = (value, one, many) => `${value} ${value === 1 ? one : many}`;

export function Summary({ dashboard, categories, onOpen }) {
  const { metrics, byCategory, byPriority, dailyRisks } = dashboard;
  const colors = new Map(categories.map(category => [category.name, category.color]));
  const risks = dailyRisks.filter(ticket => !isDone(ticket)).sort((a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority));
  const totals = new Map(byPriority.map(item => [item.name, item.count]));
  return (
    <div className="summary">
      <section className="receipt" aria-labelledby="summary-title">
        <h1 id="summary-title" tabIndex={-1}>{t("Cierre del turno")}</h1>
        <dl className="totals">
          <div><dt>{t("Tickets registrados")}</dt><dd>{metrics.totalTickets}</dd></div>
          <div><dt>{t("Abiertos")}</dt><dd>{metrics.openTickets}</dd></div>
          <div><dt>{t("En progreso")}</dt><dd>{metrics.inProgressTickets}</dd></div>
          <div><dt>{t("Resueltos")}</dt><dd>{metrics.resolvedTickets}</dd></div>
          <div><dt>{t("Creados con sugerencia")}</dt><dd>{metrics.analyzedTickets}</dd></div>
        </dl>
        <h2>{t("Por categoría")}</h2>
        <ul className="by-category">
          {[...byCategory].sort((a, b) => b.count - a.count).map(item => (
            <li key={item.name}>
              <span>{translate(item.name)}</span><b>{item.count}</b>
              <i style={{ "--tape": colors.get(item.name) ?? "#5F6B73", "--size": item.count / metrics.totalTickets }} aria-hidden="true" />
            </li>
          ))}
        </ul>
      </section>
      <div>
        <section aria-labelledby="stacks-title">
          <h2 id="stacks-title">{t("Cuántos hay de cada prioridad")}</h2>
          <ul className="stacks">
            {priorities.map(priority => (
              <li key={priority}>
                <div className="stack" aria-hidden="true">{Array.from({ length: Math.min(totals.get(priority) ?? 0, 12) }, (_, index) => <i key={index} className={`paper-${priority}`} style={{ "--i": index }} />)}</div>
                <p><Priority value={priority} /> <span>{count(totals.get(priority) ?? 0, "ticket", "tickets")}</span></p>
              </li>
            ))}
          </ul>
        </section>
        <section className="risks" aria-labelledby="risks-title">
          <h2 id="risks-title">{t("Para mirar antes de irse")}</h2>
          {risks.length ? <ul>{risks.map(ticket => (
            <li key={ticket.id}><button type="button" className={`spiked paper-${ticket.priority}`} onClick={() => onOpen(ticket.id)}><span>{t(ticket.title)}</span><small>{translate(ticket.priority)}, {translate(ticket.status).toLowerCase()}</small></button></li>
          ))}</ul> : <p>{t("No quedan tickets críticos ni de prioridad alta.")}</p>}
        </section>
      </div>
    </div>
  );
}

export function Categories({ categories, tickets }) {
  return (
    <div className="categories">
      <h1 tabIndex={-1}>{t("Cada categoría tiene su cinta")}</h1>
      <ul>
        {categories.map(category => (
          <li key={category.id}>
            <h2 style={{ "--tape": category.color }}>{translate(category.name)}</h2>
            <p>{t(category.description)}</p>
            <p>{t("La atiende {area}.", { area: t(category.responsibleArea) })} {count(tickets.filter(ticket => ticket.categoryId === category.id).length, "ticket", "tickets")}.</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HowItWorks({ aiStatus }) {
  const known = typeof aiStatus?.demoMode === "boolean";
  return (
    <div className="how">
      <h1 tabIndex={-1}>{t("Cómo funciona esta demo")}</h1>
      <section>
        <h2>{t("De dónde salen las sugerencias")}</h2>
        <dl className="totals">
          <div><dt>{t("Ahora responde")}</dt><dd>{!known ? t("Sin datos") : aiStatus.demoMode ? t("Reglas fijas") : aiStatus.provider === "workers-ai" ? "Workers AI" : "Gemini"}</dd></div>
          <div><dt>{t("Modelo de IA")}</dt><dd>{aiStatus?.demoMode === false ? aiStatus.model ?? t("Sin datos") : t("Ninguno")}</dd></div>
        </dl>
        <p>{t(!known ? "Todavía no pudimos consultar el estado del análisis."
          : aiStatus.demoMode ? "Son listas de palabras escritas a mano. «Caído» sube la prioridad a crítica y «bloqueado» a alta. No interpretan contexto, así que se equivocan con frases ambiguas."
            : aiStatus.provider === "workers-ai" ? "Gemma 4 lee el título, la descripción y el área, y propone categoría, impacto y urgencia. La prioridad la calcula el servidor. Si el modelo falla o se agota el cupo gratuito del día, responden reglas fijas y la nota lo aclara."
              : "Cada análisis intenta usar Gemini desde el servidor. Si falla, responden las reglas y la nota lo aclara.")}</p>
        <p>{t("Las palabras marcadas siempre están en el ticket. Si un modelo cita algo que no aparece en el texto, la cita se descarta.")}</p>
      </section>
      <Evaluation />
      <section>
        <h2>{t("Quién decide")}</h2>
        <p>{t("Una persona acepta o corrige cada sugerencia. La prioridad se calcula con el impacto y la urgencia que esa persona confirma, y el historial guarda los valores anteriores y el motivo.")}</p>
      </section>
      <section>
        <h2>{t("Qué pasa con tus datos")}</h2>
        <p>{t("Tienes un espacio propio con ocho tickets ficticios. Nadie más lo ve y vence en una hora. No cargues datos reales.")}</p>
      </section>
    </div>
  );
}
