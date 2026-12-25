import { getLang, t } from "./i18n.js";

// The full code is unique in the database. Eight characters are enough to tell tickets apart on screen.
export const shortCode = code => String(code ?? "").slice(0, 11);

const labels = {
  low: "Baja", medium: "Media", high: "Alta", critical: "Crítica",
  open: "Abierto", in_progress: "En progreso", waiting_user: "Esperando usuario", resolved: "Resuelto", closed: "Cerrado",
  whatsapp: "WhatsApp", email: "Correo", llamada: "Llamada", presencial: "Presencial", sistema_interno: "Sistema interno",
  "Correo electronico": "Correo electrónico"
};
export const translate = key => t(labels[key] ?? key);

// "Impacto" is masculine in Spanish; "prioridad" and "urgencia" are feminine.
export const translateImpact = key => t(({ low: "Bajo", medium: "Medio", high: "Alto" })[key] ?? key);

export const priorities = ["critical", "high", "medium", "low"];
export const levels = ["low", "medium", "high"];
export const statuses = ["open", "in_progress", "waiting_user", "resolved", "closed"];
export const channels = ["whatsapp", "email", "llamada", "presencial", "sistema_interno"];
export const isDone = ticket => ticket.status === "resolved" || ticket.status === "closed";

export function formatDate(iso) {
  if (!iso) return t("Sin fecha");
  return new Date(iso).toLocaleString(getLang() === "en" ? "en-GB" : "es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}

export function age(iso) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (minutes < 1) return t("recién");
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h`;
  return `${Math.round(minutes / 1440)} d`;
}

// The API stores raw status keys in the history text.
export function eventText(text) {
  const status = /^Estado actualizado a (\w+)\.$/.exec(text)?.[1];
  return status ? t("Estado cambiado a «{status}».", { status: translate(status) }) : t(text);
}

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

export async function requestJson(path, options) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" }, credentials: "include", ...options
    });
  } catch {
    throw new Error("No hay conexión con el servidor. Revisa tu red y vuelve a intentar.");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      window.dispatchEvent(new Event("session-expired"));
      throw new Error("No se guardó: tu espacio de prueba venció.");
    }
    throw new Error(payload.error ?? "No se pudo completar la operación.");
  }
  return payload;
}

export const send = (path, method, body) => requestJson(path, { method, body: JSON.stringify(body) });
