import { getLang, quote, t } from "./i18n.js";
import { translate, translateImpact } from "./lib.js";

const plain = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Marks the exact words that justified a suggestion.
export function Marked({ text, evidence = [] }) {
  const words = evidence.map(item => item.text).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!words.length) return text;
  const escaped = words.map(word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const wanted = new Set(words.map(plain));
  return text.normalize("NFC").split(new RegExp(`(${escaped.join("|")})`, "gi")).map((part, index) =>
    index % 2 && wanted.has(plain(part)) ? <mark key={index}>{part}</mark> : part);
}

export function Priority({ value }) {
  return <strong className={`priority priority-${value}`}>{translate(value)}</strong>;
}

export function Stamp({ children, tone = "red", fresh = false }) {
  return <span tabIndex={-1} className={`stamp stamp-${tone}${fresh ? " is-fresh" : ""}`}>{children}</span>;
}

// Radio buttons keep arrow keys and form semantics for free.
export function Choice({ legend, name, value, options, onChange, disabled, label = translate }) {
  return (
    <fieldset className="choice" disabled={disabled}>
      <legend>{legend}</legend>
      <div>
        {options.map(option => (
          <label key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span>{label(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const fromModel = analysis => Boolean(analysis?.provider) && analysis.provider !== "demo";
export const originLabel = analysis => fromModel(analysis)
  ? `${t("Lo escribió un modelo de IA")}${analysis.model ? ` (${analysis.model})` : ""}`
  : analysis.provider === "demo" ? t("Lo escribieron reglas fijas, sin IA") : t("Origen no informado");

export function PencilNote({ analysis }) {
  const evidence = analysis.evidence ?? [];
  const pick = kinds => evidence.filter(item => kinds.includes(item.supports)).map(item => quote(item.text)).join(", ");
  const why = pick(["priority", "model"]);
  const category = pick(["category"]);
  return (
    <aside className="pencil" tabIndex={-1} aria-label={t("Sugerencia de triaje")}>
      <p className="pencil-main">{t("Prioridad {priority}", { priority: getLang() === "en" ? translate(analysis.priority) : translate(analysis.priority).toLowerCase() })}</p>
      <p>{t("Impacto {impact}, urgencia {urgency}.", { impact: translateImpact(analysis.impact).toLowerCase(), urgency: translate(analysis.urgency).toLowerCase() })}</p>
      <p>{why
        ? t("Por {why}.", { why })
        : analysis.provider === "demo"
          ? t("Ninguna palabra cambia la prioridad: sale del impacto y la urgencia que cargaste.")
          : t("No citó palabras del ticket: revísala con más cuidado.")}</p>
      <p>{t(category ? "Categoría: {category}, por {why}." : "Categoría: {category}.", { category: translate(analysis.category), why: category })}</p>
      <p className="origin">{originLabel(analysis)}</p>
      {analysis.warning ? <p>{t(analysis.warning)}</p> : null}
    </aside>
  );
}

// The rules build this sentence with the category name.
const summaryText = analysis => analysis.summary?.startsWith("Solicitud relacionada con ") && analysis.provider === "demo"
  ? t("Solicitud relacionada con {category}.", { category: getLang() === "en" ? translate(analysis.category) : translate(analysis.category).toLowerCase() }) : analysis.summary;

export function AnalysisDetails({ analysis }) {
  return (
    <details className="more">
      <summary>{t("Ver la sugerencia completa")}</summary>
      <dl>
        <Row label={t("Resumen")}>{summaryText(analysis)}</Row>
        <Row label={t("Posible causa")}>{t(analysis.possibleCause)}</Row>
        <Row label={t("Área responsable")}>{t(analysis.responsibleArea)}</Row>
        <Row label={t("Respuesta para el usuario")}>{t(analysis.suggestedReply)}</Row>
        {analysis.provider === "gemini" ? <Row label={t("Confianza que declara el modelo")}>{translate(analysis.confidence)}</Row> : null}
        {analysis.missingInfo?.length ? <Row label={t("Datos que faltan")}>{analysis.missingInfo.join(" ")}</Row> : null}
      </dl>
      {analysis.suggestedSteps?.length ? <>
        <h4>{t("Pasos sugeridos")}</h4>
        <ol>{analysis.suggestedSteps.map((step, index) => <li key={index}>{t(step)}</li>)}</ol>
      </> : null}
    </details>
  );
}

export function Row({ label, children }) {
  return <div className="row"><dt>{label}</dt><dd>{children}</dd></div>;
}
