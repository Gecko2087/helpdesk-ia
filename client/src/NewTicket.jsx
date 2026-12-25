import { useRef, useState } from "react";
import { calculatePriority } from "../../server/src/utils/calculatePriority.js";
import { examples, examplesEn } from "../../shared/demo-examples.js";
import { getLang, t } from "./i18n.js";
import { channels, levels, send, translate, translateImpact } from "./lib.js";
import { reveal } from "./motion.js";
import { AnalysisDetails, Choice, Marked, PencilNote, Priority, Stamp } from "./parts.jsx";

const empty = { title: "", description: "", requesterName: "", requesterArea: "", sourceChannel: "email", impact: "medium", urgency: "medium" };
const limits = { title: 5, description: 20, requesterName: 2, requesterArea: 2 };
const missingText = { title: "un título de 5 letras o más", description: "una descripción de 20 letras o más", requesterName: "quién lo pide", requesterArea: "su área" };

export function NewTicket({ aiStatus, onSaved }) {
  const [form, setForm] = useState(empty);
  const [result, setResult] = useState(null);
  const [decision, setDecision] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const revision = useRef(0);

  // Changing the text throws the suggestion away; correcting impact or urgency is the review itself.
  function change(patch) {
    const triageOnly = Object.keys(patch).every(key => key === "impact" || key === "urgency");
    const next = { ...form, ...patch };
    setForm(next);
    if (triageOnly && aiStatus?.verifiedAnalysis && result) {
      const same = next.impact === result.data.impact && next.urgency === result.data.urgency;
      setDecision(same ? "accepted" : "corrected");
      return;
    }
    revision.current += 1;
    setResult(null);
    setDecision(null);
  }

  const missing = Object.keys(limits).filter(key => form[key].trim().length < limits[key]);
  const known = typeof aiStatus?.demoMode === "boolean";
  const text = field => ({ value: form[field], onChange: event => change({ [field]: event.target.value }) });

  async function analyze() {
    const current = revision.current;
    setBusy("analyze");
    setError("");
    setResult(null);
    setDecision(null);
    try {
      const response = await send("/tickets/analyze", "POST", { ...form, language: getLang() });
      if (current !== revision.current) return;
      setResult(response);
      reveal(".pencil");
    } catch (failure) {
      if (current === revision.current) setError(failure.message);
    } finally {
      setBusy(null);
    }
  }

  async function hang() {
    setBusy("save");
    setError("");
    try {
      const { data } = await send("/tickets", "POST", { ...form, ...(result.analysisId ? { analysisId: result.analysisId } : { analysis: result.data }) });
      await onSaved(data);
    } catch (failure) {
      setError(failure.message);
      setBusy(null);
    }
  }

  const priority = calculatePriority(form.impact, form.urgency);

  return (
    <div className="order">
      <form className="pad" onSubmit={event => { event.preventDefault(); analyze(); }}>
        <h1 tabIndex={-1}>{t("Nuevo ticket")}</h1>
        <div className="examples">
          <p>{t("Empieza con un ejemplo o escribe un caso inventado.")}</p>
          {(getLang() === "en" ? examplesEn : examples).map(({ label, ...example }) => <button key={label} type="button" className="button button-quiet" onClick={() => change(example)}>{label}</button>)}
          <button type="button" className="button button-quiet" onClick={() => change(empty)}>{t("Limpiar")}</button>
        </div>
        <label className="field wide">{t("Qué pasa")}<input maxLength={160} {...text("title")} /></label>
        <label className="field wide">{t("Cuéntalo con detalle")}<textarea maxLength={8000} {...text("description")} /></label>
        <label className="field">{t("Quién lo pide")}<input maxLength={120} {...text("requesterName")} /></label>
        <label className="field">{t("Área")}<input maxLength={120} {...text("requesterArea")} /></label>
        <label className="field">{t("Canal")}
          <select {...text("sourceChannel")}>{channels.map(channel => <option key={channel} value={channel}>{translate(channel)}</option>)}</select>
        </label>
        <Choice legend={t("Impacto")} label={translateImpact} name="impact" value={form.impact} options={levels} onChange={impact => change({ impact })} />
        <Choice legend={t("Urgencia")} name="urgency" value={form.urgency} options={levels} onChange={urgency => change({ urgency })} />
        <p className="wide small">
          {!known ? t("No sabemos si el análisis está disponible. Recarga la página antes de seguir.")
            : aiStatus.demoMode ? t("Hoy la sugerencia sale de reglas fijas. Nada de lo que escribas se envía a un modelo de IA.")
              : aiStatus.provider === "workers-ai" ? t("El título, la descripción y el área los lee un modelo de IA en Cloudflare, que no los usa para entrenar. Usa solo datos ficticios.")
                : <>{t("El título, la descripción y el área se envían a Google Gemini. Usa solo datos ficticios.")} <a href="https://ai.google.dev/gemini-api/docs/pricing" target="_blank" rel="noreferrer">{t("Condiciones de Google")}</a></>}
        </p>
        <div className="wide actions">
          <button type="submit" className="button button-pencil" disabled={missing.length > 0 || busy !== null || !known}>
            {busy === "analyze" ? t("Leyendo el ticket…") : t("Pedir sugerencia")}
          </button>
          {missing.length ? <p className="small">{t("Falta {list}.", { list: missing.map(key => t(missingText[key])).join(", ") })}</p> : null}
        </div>
      </form>

      <section className="printer" aria-label={t("Ticket impreso")}>
        <div className="printer-slot" aria-hidden="true" />
        <article className={`docket paper-${priority}`} key={result ? "marked" : "blank"} data-marked={Boolean(result)}>
          <header><p><Priority value={priority} /></p></header>
          <h2>{form.title ? <Marked text={form.title} evidence={result?.data.evidence} /> : t("Tu ticket se imprime aquí")}</h2>
          <p className="docket-text">{form.description ? <Marked text={form.description} evidence={result?.data.evidence} /> : t("Completa el formulario y pide la sugerencia. Después decides si la aceptas o la corriges.")}</p>
          {result ? <PencilNote analysis={result.data} /> : null}
          {decision ? <Stamp key={decision} fresh tone={decision === "accepted" ? "green" : "red"}>{decision === "accepted" ? t("Aceptado") : t("Corregido")}</Stamp> : null}
          {result ? <AnalysisDetails analysis={result.data} /> : null}
        </article>
        <div aria-live="polite">
          {result && !decision ? <p>{t("¿Estás de acuerdo? Para corregirla, cambia el impacto o la urgencia.")}</p> : null}
          {decision === "corrected" ? <p>{t("Se guarda tu criterio. La sugerencia original queda en el ticket.")}</p> : null}
          {error ? <p className="bad">{t(error)}</p> : null}
        </div>
        {result ? <div className="stamps">
          {decision !== "accepted" ? <button type="button" className="button button-green" disabled={busy !== null}
            onClick={() => {
              if (aiStatus?.verifiedAnalysis) change({ impact: result.data.impact, urgency: result.data.urgency });
              else setDecision("accepted");
              reveal(".hang-it");
            }}>{t("Aceptar sugerencia")}</button> : null}
          {!decision ? <button type="button" className="button button-red" disabled={busy !== null}
            onClick={() => document.querySelector('.pad input[name="impact"]:checked')?.focus()}>{t("Corregirla")}</button> : null}
          {decision ? <button type="button" className="button hang-it" disabled={busy !== null} onClick={hang}>{busy === "save" ? t("Imprimiendo…") : t("Colgar en el riel")}</button> : null}
        </div> : null}
      </section>
    </div>
  );
}
