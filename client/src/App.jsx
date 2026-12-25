import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { setLang, t, useLang } from "./i18n.js";
import { requestJson } from "./lib.js";
import { NewTicket } from "./NewTicket.jsx";
import { Categories, HowItWorks, Summary } from "./Pages.jsx";
import { reducedMotion } from "./motion.js";
import { Board } from "./Rail.jsx";
import { TicketCounter } from "./TicketCounter.jsx";

const views = [["tickets", "Riel"], ["summary", "Cierre"], ["categories", "Categorías"], ["how", "Cómo funciona"]];

export function App() {
  const lang = useLang();
  const [view, setView] = useState("tickets");
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [expired, setExpired] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [printedId, setPrintedId] = useState(null);
  // "loading" keeps the shutter down, "open" rolls it up over the first board, "done" removes it.
  const [shutter, setShutter] = useState(() => reducedMotion() ? "done" : "loading");
  const trigger = useRef(null);
  const main = useRef(null);
  const visited = useRef(false);
  const takeFocus = useRef(false);

  const load = useCallback(async () => {
    setFailed(false);
    setNotice("");
    try {
      await requestJson("/demo/session", { method: "POST" });
      const [dashboard, tickets, categories, aiStatus] = await Promise.all(["/dashboard", "/tickets", "/categories", "/ai/status"].map(path => requestJson(path)));
      if (!dashboard.data?.metrics || !Array.isArray(tickets.data) || !Array.isArray(categories.data)) throw new Error("Respuesta incompleta");
      setExpired(false);
      setData({ dashboard: dashboard.data, tickets: tickets.data, categories: categories.data, aiStatus });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("HelpDesk: triaje con revisión humana");
  }, [lang]);

  useEffect(() => {
    const onExpired = () => setExpired(true);
    window.addEventListener("session-expired", onExpired);
    return () => window.removeEventListener("session-expired", onExpired);
  }, []);

  // On wide screens the first visit starts with a ticket already on the counter.
  useEffect(() => {
    if (data && !visited.current && window.innerWidth > 1180) setSelectedId(starter(data.tickets)?.id ?? null);
  }, [data]);

  // Move focus to the new view's heading, except on first paint.
  useEffect(() => {
    if (!data) return;
    if (visited.current && selectedId === null) {
      main.current?.querySelector("h1")?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    visited.current = true;
  }, [view, data !== null]);

  useEffect(() => {
    if (shutter === "loading" && (data || failed)) {
      const timer = setTimeout(() => setShutter("open"), Math.max(0, 900 - performance.now()));
      return () => clearTimeout(timer);
    }
    if (shutter !== "open") return undefined;
    const timer = setTimeout(() => setShutter("done"), 3600);
    return () => clearTimeout(timer);
  }, [shutter, data !== null, failed]);

  const close = useCallback(() => {
    setSelectedId(null);
    const id = trigger.current ?? selectedId;
    requestAnimationFrame(() => document.querySelector(`[data-slip="${id}"] button`)?.focus());
  }, [selectedId]);

  useEffect(() => {
    if (selectedId === null) return undefined;
    const onKey = event => { if (event.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedId, close]);

  const tickets = data?.tickets;
  const visible = useMemo(() => {
    const wanted = query.trim().toLowerCase();
    return !wanted ? tickets ?? [] : tickets.filter(ticket =>
      `${ticket.code} ${t(ticket.title)} ${ticket.requesterName} ${t(ticket.requesterArea)} ${t(ticket.description)}`.toLowerCase().includes(wanted));
  }, [query, tickets, lang]);

  function go(next) {
    setSelectedId(null);
    setPrintedId(null);
    setView(next);
  }

  function open(id) {
    trigger.current = id;
    takeFocus.current = true;
    setPrintedId(null);
    setSelectedId(id);
    setView("tickets");
  }

  async function changed(ticket) {
    setData(current => ({ ...current, tickets: current.tickets.map(item => item.id === ticket.id ? { ...item, ...ticket } : item) }));
    try {
      const { data: dashboard } = await requestJson("/dashboard");
      setData(current => ({ ...current, dashboard }));
    } catch {
      setNotice("El cambio se guardó, pero el cierre muestra números anteriores.");
    }
  }

  async function saved(ticket) {
    setQuery("");
    await load();
    // Already saved on the server: show it even if the refresh failed.
    setData(current => current.tickets.some(item => item.id === ticket.id) ? current : { ...current, tickets: [ticket, ...current.tickets] });
    setPrintedId(ticket.id);
    setView("tickets");
  }

  if (!data) return <><Rough /><Shutter state={shutter} /><Opening failed={failed} onRetry={load} /></>;

  return (
    <>
      <Shutter state={shutter} />
      <a className="skip" href="#main">{t("Ir al contenido")}</a>
      <header className="top">
        <p className="brand">HelpDesk</p>
        <nav aria-label={t("Secciones")}>
          {views.map(([id, label]) => (
            <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>{t(label)}</button>
          ))}
        </nav>
        <button type="button" className="button button-new" aria-current={view === "new" ? "page" : undefined} onClick={() => go("new")}>{t("Nuevo ticket")}</button>
        <div className="langs" role="group" aria-label={t("Idioma")}>
          <button type="button" lang="es" aria-label="ES, español" aria-pressed={lang === "es"} onClick={() => setLang("es")}>ES</button>
          <button type="button" lang="en" aria-label="EN, English" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        </div>
      </header>
      {expired ? (
        <div className="banner" role="alert">
          <p>{t("Tu espacio de prueba venció después de una hora y sus datos se borraron.")}</p>
          <button type="button" className="button" onClick={async () => { await load(); go("tickets"); }}>{t("Abrir un espacio nuevo")}</button>
        </div>
      ) : failed || notice ? (
        <div className="banner" role="alert">
          <p>{t(notice || "No pudimos actualizar los datos. Lo que ves puede estar desactualizado.")}</p>
          <button type="button" className="button button-quiet" onClick={load}>{t("Volver a cargar")}</button>
        </div>
      ) : null}
      <main id="main" ref={main} className={shutter === "done" ? undefined : "is-arriving"}>
        {view === "tickets" ? (
          <Board tickets={visible} total={tickets.length} query={query} onQueryChange={setQuery} selectedId={selectedId} printedId={printedId} onOpen={open} onNew={() => go("new")}>
            {selectedId !== null
              ? <TicketCounter key={`${selectedId}-${lang}`} id={selectedId} takeFocus={takeFocus.current} onClose={close} onChanged={changed} />
              : <Welcome printed={tickets.find(ticket => ticket.id === printedId)} onOpen={open} first={visible} />}
          </Board>
        ) : null}
        {view === "new" ? <NewTicket aiStatus={data.aiStatus} onSaved={saved} /> : null}
        {view === "summary" ? <Summary dashboard={data.dashboard} categories={data.categories} onOpen={open} /> : null}
        {view === "categories" ? <Categories categories={data.categories} tickets={tickets} /> : null}
        {view === "how" ? <HowItWorks aiStatus={data.aiStatus} /> : null}
      </main>
      <footer>{t("Demo con datos ficticios. Tu espacio es privado y se borra en una hora.")}</footer>
      <Rough />
    </>
  );
}

const Rough = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
    <filter id="rough" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="grain" /><feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" result="edge" /><feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.6" result="holes" /><feComposite in="edge" in2="holes" operator="in" /></filter>
  </svg>
);

function Shutter({ state }) {
  if (state === "done") return null;
  return (
    <div className={`shutter is-${state}`} aria-hidden="true">
      <div className="shutter-curtain"><strong>HelpDesk</strong><p>{t("Abriendo tu espacio de prueba…")}</p></div>
    </div>
  );
}

// The clearest ticket to try a suggestion on, or the first one there is.
const starter = tickets => tickets.find(ticket => ticket.title.startsWith("Usuario bloqueado")) ?? tickets[0];

function Welcome({ printed, first, onOpen }) {
  const suggestion = starter(first);
  return (
    <div className="welcome" role={printed ? "status" : undefined}>
      <h2>{printed ? t("«{title}» ya está en el riel", { title: t(printed.title) }) : t("El mostrador está libre")}</h2>
      <p>{printed
        ? t("Quedó en el lugar que le toca por prioridad. Ábrelo para cambiar el estado, agregar una nota o revisar el triaje.")
        : t("Abre un ticket y pide una sugerencia de triaje. Verás qué palabras pesaron y podrás aceptarla o corregirla.")}</p>
      {printed ? <button type="button" className="button" onClick={() => onOpen(printed.id)}>{t("Abrir ese ticket")}</button>
        : suggestion ? <button type="button" className="button" onClick={() => onOpen(suggestion.id)}>{t("Probar con «{title}»", { title: t(suggestion.title) })}</button> : null}
    </div>
  );
}

function Opening({ failed, onRetry }) {
  return (
    <main className="opening">
      <div className="board">
        <div className="rail">
          {[0, 1, 2, 3, 4].map(index => (
            <div key={index} className="slot" style={{ "--i": index }}>
              <i className="clip" aria-hidden="true" />
              <div className="hang"><div className="slip paper-medium">
                {index === 0 ? (failed ? (
                  <div role="alert">
                    <h1 className="slip-title">{t("No pudimos abrir tu espacio de prueba")}</h1>
                    <p>{t("Prueba de nuevo en un momento.")}</p>
                    <button type="button" className="button" onClick={onRetry}>{t("Reintentar")}</button>
                  </div>
                ) : <p className="slip-title" role="status">{t("Abriendo tu espacio de prueba…")}</p>) : <div className="ghost-lines"><i /><i /><i /></div>}
              </div></div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
