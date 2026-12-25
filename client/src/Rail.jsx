import { useMemo, useRef } from "react";
import { t } from "./i18n.js";
import { age, isDone, priorities, shortCode, translate } from "./lib.js";
import { useSlipMotion } from "./motion.js";
import { Priority } from "./parts.jsx";

const byUrgency = (a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
  a.createdAt.localeCompare(b.createdAt) || a.id - b.id;

export function Board({ tickets, total, query, onQueryChange, selectedId, printedId, onOpen, onNew, children }) {
  const boardRef = useRef(null);
  const live = useMemo(() => tickets.filter(ticket => !isDone(ticket)).sort(byUrgency), [tickets]);
  const done = useMemo(() => tickets.filter(isDone).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [tickets]);
  useSlipMotion(boardRef);

  return (
    <div className="board" ref={boardRef}>
      <div className="board-head">
        <h1 tabIndex={-1}>{query ? t("{n} de {total} tickets coinciden", { n: live.length + done.length, total }) : live.length === 1 ? t("Queda 1 ticket en el riel") : t("Quedan {n} tickets en el riel", { n: live.length })}</h1>
        <p>{t("A la izquierda, lo que sale primero. Abre uno para trabajarlo.")}</p>
        <label className="search">
          <span>{t("Buscar")}</span>
          <input type="search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder={t("Título, persona o código")} />
        </label>
      </div>

      {live.length ? (
        <ul className="rail" aria-label={t("Tickets pendientes, por prioridad")}>
          {live.map((ticket, index) => (
            <li key={ticket.id} data-slip={ticket.id} data-place="rail"
              className={ticket.id === printedId ? "slot is-printing" : "slot"} style={{ "--i": index }}>
              <div className="hang"><button type="button" className={`slip paper-${ticket.priority}`} aria-pressed={ticket.id === selectedId}
                onClick={event => onOpen(ticket.id, event.currentTarget)}>
                <span className="slip-top"><Priority value={ticket.priority} /> <span>{age(ticket.createdAt)}</span></span>
                <span className="slip-title">{t(ticket.title)}</span>
                <span className="slip-meta">{ticket.requesterName}, {t(ticket.requesterArea)}</span>
                <span className="slip-meta">{translate(ticket.status)}</span>
                <span className="tape" style={{ "--tape": ticket.category?.color ?? "#5F6B73" }}>{ticket.category ? translate(ticket.category.name) : t("Sin categoría")}</span>
                <span className="slip-code">{shortCode(ticket.code)}</span>
              </button></div>
              <i className="clip" aria-hidden="true" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rail rail-empty">
          <div className="slot"><i className="clip" aria-hidden="true" /><div className="hang"><div className="slip paper-medium">
            <strong className="slip-title">{query && total ? t("Ningún ticket pendiente coincide con «{query}»", { query }) : t("No queda nada pendiente")}</strong>
            {query && total
              ? <button type="button" className="button" onClick={() => onQueryChange("")}>{t("Borrar búsqueda")}</button>
              : <button type="button" className="button" onClick={onNew}>{t("Cargar un ticket")}</button>}
          </div></div></div>
        </div>
      )}

      <div className="counter">
        <div className="counter-work">{children}</div>
        <section className="spindle" aria-labelledby="spindle-title">
          <h2 id="spindle-title">{t("Terminados")} <span>{done.length}</span></h2>
          {done.length ? (
            <ul>
              {done.map((ticket, index) => (
                <li key={ticket.id} data-slip={ticket.id} data-place="spike" style={{ "--tilt": `${[-2.5, 1.8, -1, 2.6, .6][ticket.id % 5]}deg`, zIndex: done.length - index }}>
                  <button type="button" className={`spiked paper-${ticket.priority}`} aria-pressed={ticket.id === selectedId}
                    onClick={event => onOpen(ticket.id, event.currentTarget)}>
                    <span>{t(ticket.title)}</span>
                    <small>{translate(ticket.status)}, {shortCode(ticket.code)}</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p>{t(query ? "Ningún ticket terminado coincide." : "El pinche está vacío. Los tickets resueltos y cerrados terminan aquí.")}</p>}
          <span className="spindle-base" aria-hidden="true" />
        </section>
      </div>
    </div>
  );
}
