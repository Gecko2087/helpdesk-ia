import { useEffect, useRef, useState } from "react";
import { calculatePriority } from "../../server/src/utils/calculatePriority.js";
import { getLang, t } from "./i18n.js";
import { eventText, formatDate, isDone, levels, requestJson, send, shortCode, statuses, translate, translateImpact } from "./lib.js";
import { reveal } from "./motion.js";
import { AnalysisDetails, Choice, Marked, PencilNote, Priority, Row, Stamp, fromModel } from "./parts.jsx";

const REVIEWED = "Sugerencia revisada: coincide con el triaje actual.";

// Remounted per ticket (key), so late answers from another ticket never land here.
export function TicketCounter({ id, takeFocus, onClose, onChanged }) {
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [triage, setTriage] = useState({ impact: "medium", urgency: "medium" });
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [freshStamp, setFreshStamp] = useState(false);
  const alive = useRef(true);
  const heading = useRef(null);
  const reasonRef = useRef(null);

  function show(data) {
    setTicket(data);
    setTriage({ impact: data.impact, urgency: data.urgency });
  }

  async function load() {
    setError("");
    try {
      const { data } = await requestJson(`/tickets/${id}`);
      if (!alive.current) return;
      show(data);
      setProposal(data.analysisProposal ?? null);
    } catch (failure) {
      if (alive.current) setError(failure.message);
    }
  }

  useEffect(() => {
    alive.current = true;
    load();
    const node = heading.current;
    if (takeFocus) node?.focus({ preventScroll: true });
    if (takeFocus && node && node.getBoundingClientRect().top > window.innerHeight * .72) node.scrollIntoView({ block: "start" });
    return () => { alive.current = false; };
  }, []);

  async function run(action, work) {
    if (busy) return;
    setBusy(action);
    setError("");
    setFeedback("");
    try {
      await work();
    } catch (failure) {
      if (alive.current) setError(failure.message);
    } finally {
      if (alive.current) setBusy(null);
    }
  }

  async function save(path, method, body, message) {
    const { data } = await send(`/tickets/${id}/${path}`, method, body);
    onChanged(data);
    if (!alive.current) return;
    show(data);
    setFeedback(message);
  }

  const setStatus = status => status !== ticket.status && run("status", () =>
    save("status", "PATCH", { status }, t("Estado: {status}.", { status: translate(status) })));

  const suggest = () => run("suggest", async () => {
    const { title, description, requesterName, requesterArea, sourceChannel, impact, urgency } = ticket;
    const { data } = await send("/tickets/analyze", "POST", { title: t(title), description: t(description), requesterName, requesterArea: t(requesterArea), sourceChannel, impact, urgency, language: getLang() });
    if (!alive.current) return;
    setProposal(data);
    reveal(".pencil");
  });

  const review = (next, why) => run("triage", async () => {
    await save("priority", "PATCH", { ...next, reason: why }, t("Triaje guardado. El motivo quedó en el historial."));
    if (!alive.current) return;
    setReason("");
    setFreshStamp(true);
    reveal(".stamp");
  });

  const matches = proposal && ticket && proposal.impact === ticket.impact && proposal.urgency === ticket.urgency;

  const accept = () => matches
    ? run("triage", async () => {
        await save("notes", "POST", { content: REVIEWED }, t("La sugerencia coincide con el triaje. Quedó anotado."));
        if (!alive.current) return;
        setFreshStamp(true);
        reveal(".stamp");
      })
    : review({ impact: proposal.impact, urgency: proposal.urgency },
        `Sugerencia ${fromModel(proposal) ? "del modelo" : "de las reglas"} aceptada.`);

  const reviewed = ticket?.events.some(event => event.type === "priority_reviewed");
  const decided = proposal && (ticket.analysisProposal || reviewed || ticket.notes.some(item => item.content === REVIEWED));
  const stamp = !ticket ? null
    : isDone(ticket) ? [translate(ticket.status), "red"]
      : decided ? (matches ? [t("Aceptado"), "green"] : [t("Corregido"), "red"])
        : reviewed ? [t("Revisado"), "green"] : null;
  const changed = ticket && (triage.impact !== ticket.impact || triage.urgency !== ticket.urgency);

  return (
    <section className="ticket" aria-labelledby="ticket-title">
      <article className={`docket paper-${ticket?.priority ?? "medium"}`}>
        <header>
          <p>{ticket ? <><Priority value={ticket.priority} /> {shortCode(ticket.code)}</> : " "}</p>
          <button type="button" className="button button-quiet" onClick={onClose}>{t("Volver al riel")}</button>
        </header>
        <h2 id="ticket-title" ref={heading} tabIndex={-1}>
          {ticket ? <Marked text={t(ticket.title)} evidence={proposal?.evidence} /> : error ? t("No pudimos abrir este ticket") : t("Abriendo el ticket")}
        </h2>
        {!ticket && !error ? <div className="ghost-lines" role="status"><span className="sr-only">{t("Cargando")}</span><i /><i /><i /></div> : null}
        {!ticket && error ? <div role="alert"><p>{t(error)}</p><button type="button" className="button" onClick={load}>{t("Reintentar")}</button></div> : null}
        {ticket ? <>
          <p className="docket-text"><Marked text={t(ticket.description)} evidence={proposal?.evidence} /></p>
          <dl>
            <Row label={t("Pide")}>{ticket.requesterName}, {t(ticket.requesterArea)}</Row>
            <Row label={t("Canal")}>{translate(ticket.sourceChannel)}</Row>
            <Row label={t("Entró")}>{formatDate(ticket.createdAt)}</Row>
            <Row label={t("Categoría")}>{ticket.category ? translate(ticket.category.name) : t("Sin categoría")}</Row>
            <Row label={t("Impacto y urgencia")}>{t("{impact} y {urgency}", { impact: translateImpact(ticket.impact), urgency: translate(ticket.urgency).toLowerCase() })}</Row>
          </dl>
          {proposal ? <PencilNote analysis={proposal} /> : null}
          {stamp ? <Stamp key={stamp[0]} tone={stamp[1]} fresh={freshStamp || busy !== null || Boolean(feedback)}>{stamp[0]}</Stamp> : null}
          {proposal ? <AnalysisDetails analysis={proposal} /> : null}
        </> : null}
      </article>

      {ticket ? (
        <div className="tools">
          <div className="messages" aria-live="polite">
            {feedback ? <p className="ok">{feedback}</p> : null}
            {error ? <p className="bad">{t(error)}</p> : null}
          </div>

          <Choice legend={t("Estado")} name="status" value={ticket.status} options={statuses} onChange={setStatus} disabled={busy !== null} />

          <div className="triage">
            <h3>{t("Triaje")}</h3>
            {!proposal ? <>
              <p>{t("Pide una segunda mirada: marcará en el papel las palabras que pesan.")}</p>
              <button type="button" className="button button-pencil" disabled={busy !== null} onClick={suggest}>
                {busy === "suggest" ? t("Leyendo el ticket…") : t("Pedir sugerencia")}
              </button>
            </> : !decided ? (
              <div className="stamps">
                <button type="button" className="button button-green" disabled={busy !== null} onClick={accept}>{t("Aceptar sugerencia")}</button>
                <button type="button" className="button button-red" disabled={busy !== null} onClick={() => reasonRef.current?.focus()}>{t("Corregirla")}</button>
              </div>
            ) : null}
            <form onSubmit={event => { event.preventDefault(); if (changed) review(triage, reason.trim()); }}>
              <Choice legend={t("Impacto")} label={translateImpact} name="impact" value={triage.impact} options={levels} disabled={busy !== null} onChange={impact => setTriage({ ...triage, impact })} />
              <Choice legend={t("Urgencia")} name="urgency" value={triage.urgency} options={levels} disabled={busy !== null} onChange={urgency => setTriage({ ...triage, urgency })} />
              <label className="field">{t("Motivo del cambio")}
                <input ref={reasonRef} value={reason} minLength={5} maxLength={280} required onChange={event => setReason(event.target.value)} placeholder={t("Afecta a todo el equipo")} />
              </label>
              <button type="submit" className="button" disabled={busy !== null || !changed}>
                {busy === "triage" ? t("Guardando…") : t("Guardar triaje")}
              </button>
              <p className="result">{changed ? <>{t("Quedará en prioridad")} <Priority value={calculatePriority(triage.impact, triage.urgency)} /></> : t("Cambia el impacto o la urgencia para guardar otro triaje.")}</p>
            </form>
          </div>

          <form className="notes" onSubmit={event => {
            event.preventDefault();
            run("note", async () => { await save("notes", "POST", { content: note.trim() }, t("Nota agregada.")); if (alive.current) setNote(""); });
          }}>
            <h3><label htmlFor="note">{t("Notas internas")}</label></h3>
            <textarea id="note" maxLength={2000} value={note} disabled={busy !== null} onChange={event => setNote(event.target.value)} placeholder={t("Usa solo datos ficticios")} />
            <button type="submit" className="button" disabled={busy !== null || note.trim().length < 2}>{busy === "note" ? t("Agregando…") : t("Agregar nota")}</button>
            {ticket.notes.length ? (
              <ul>{ticket.notes.map(item => <li key={item.id}><p>{t(item.content)}</p><time>{formatDate(item.createdAt)}</time></li>)}</ul>
            ) : null}
          </form>

          <details className="more history" open>
            <summary>{t("Historial ({n})", { n: ticket.events.length })}</summary>
            <ol>
              {ticket.events.map(event => (
                <li key={event.id}>
                  {event.type === "priority_reviewed" && event.details?.before && event.details?.after ? <p>
                    {event.details.before.priority === event.details.after.priority ? t("La prioridad quedó en") : t("La prioridad pasó de {before} a", { before: translate(event.details.before.priority).toLowerCase() })} <strong>{translate(event.details.after.priority).toLowerCase()}</strong>.
                    {event.details.before.impact !== event.details.after.impact ? ` ${t("Impacto: de {before} a {after}.", { before: translateImpact(event.details.before.impact).toLowerCase(), after: translateImpact(event.details.after.impact).toLowerCase() })}` : ""}
                    {event.details.before.urgency !== event.details.after.urgency ? ` ${t("Urgencia: de {before} a {after}.", { before: translate(event.details.before.urgency).toLowerCase(), after: translate(event.details.after.urgency).toLowerCase() })}` : ""}
                    {" "}{t("Motivo: {reason}", { reason: t(event.details.reason) })}
                  </p> : <p>{eventText(event.description)}</p>}
                  <time>{formatDate(event.createdAt)}</time>
                </li>
              ))}
            </ol>
          </details>
        </div>
      ) : null}
    </section>
  );
}
