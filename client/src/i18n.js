import { useSyncExternalStore } from "react";

// Spanish is the source text. Anything without an entry (what a visitor types) is shown as it is.
export const english = {
  // Shell
  "HelpDesk: triaje con revisión humana": "HelpDesk: triage with human review",
  "Ir al contenido": "Skip to content", "Secciones": "Sections", "Idioma": "Language",
  "Riel": "Rail", "Cierre": "Shift report", "Categorías": "Categories", "Cómo funciona": "How it works", "Nuevo ticket": "New ticket",
  "Tu espacio de prueba venció después de una hora y sus datos se borraron.": "Your demo space expired after an hour and its data was deleted.",
  "Abrir un espacio nuevo": "Open a new space",
  "No pudimos actualizar los datos. Lo que ves puede estar desactualizado.": "We couldn't refresh the data. What you see may be out of date.",
  "Volver a cargar": "Reload",
  "El cambio se guardó, pero el cierre muestra números anteriores.": "Your change was saved, but the shift report still shows the previous numbers.",
  "Demo con datos ficticios. Tu espacio es privado y se borra en una hora.": "Demo with fictional data. Your space is private and is deleted after an hour.",
  "No pudimos abrir tu espacio de prueba": "We couldn't open your demo space",
  "Prueba de nuevo en un momento.": "Try again in a moment.", "Reintentar": "Try again",
  "Abriendo tu espacio de prueba…": "Opening your demo space…",
  "«{title}» ya está en el riel": "“{title}” is on the rail",
  "El mostrador está libre": "The counter is clear",
  "Quedó en el lugar que le toca por prioridad. Ábrelo para cambiar el estado, agregar una nota o revisar el triaje.": "It took its place by priority. Open it to change the status, add a note or review the triage.",
  "Abre un ticket y pide una sugerencia de triaje. Verás qué palabras pesaron y podrás aceptarla o corregirla.": "Open a ticket and ask for a triage suggestion. You'll see which words mattered, and you can accept it or correct it.",
  "Abrir ese ticket": "Open that ticket", "Probar con «{title}»": "Try “{title}”",

  // Rail
  "{n} de {total} tickets coinciden": "{n} of {total} tickets match",
  "Queda 1 ticket en el riel": "1 ticket left on the rail", "Quedan {n} tickets en el riel": "{n} tickets left on the rail",
  "A la izquierda, lo que sale primero. Abre uno para trabajarlo.": "What goes first is on the left. Open one to work on it.",
  "Buscar": "Search", "Título, persona o código": "Title, person or code",
  "Tickets pendientes, por prioridad": "Pending tickets, by priority", "Sin categoría": "No category",
  "Ningún ticket pendiente coincide con «{query}»": "No pending ticket matches “{query}”",
  "No queda nada pendiente": "Nothing left to do", "Borrar búsqueda": "Clear search", "Cargar un ticket": "Add a ticket",
  "Terminados": "Finished", "Ningún ticket terminado coincide.": "No finished ticket matches.",
  "El pinche está vacío. Los tickets resueltos y cerrados terminan aquí.": "The spike is empty. Resolved and closed tickets end up here.",

  // Ticket
  "Estado: {status}.": "Status: {status}.",
  "Triaje guardado. El motivo quedó en el historial.": "Triage saved. Your reason is in the history.",
  "La sugerencia coincide con el triaje. Quedó anotado.": "The suggestion matches the triage. It has been noted.",
  "Sugerencia revisada: coincide con el triaje actual.": "Suggestion reviewed: it matches the current triage.",
  "Sugerencia del modelo aceptada.": "Accepted the model's suggestion.", "Sugerencia de las reglas aceptada.": "Accepted the rules' suggestion.",
  "Aceptado": "Accepted", "Corregido": "Corrected", "Revisado": "Reviewed",
  "Volver al riel": "Back to the rail", "No pudimos abrir este ticket": "We couldn't open this ticket", "Abriendo el ticket": "Opening the ticket", "Cargando": "Loading",
  "Pide": "From", "Canal": "Channel", "Entró": "Received", "Categoría": "Category", "Impacto y urgencia": "Impact and urgency", "{impact} y {urgency}": "{impact} and {urgency}",
  "Estado": "Status", "Triaje": "Triage",
  "Pide una segunda mirada: marcará en el papel las palabras que pesan.": "Ask for a second look. It will mark the words that matter on the paper.",
  "Leyendo el ticket…": "Reading the ticket…", "Pedir sugerencia": "Ask for a suggestion", "Aceptar sugerencia": "Accept suggestion", "Corregirla": "Correct it",
  "Impacto": "Impact", "Urgencia": "Urgency", "Motivo del cambio": "Reason for the change", "Afecta a todo el equipo": "It affects the whole team",
  "Guardando…": "Saving…", "Guardar triaje": "Save triage", "Quedará en prioridad": "The new priority will be",
  "Cambia el impacto o la urgencia para guardar otro triaje.": "Change the impact or urgency to save a new triage.",
  "Nota agregada.": "Note added.", "Notas internas": "Internal notes", "Usa solo datos ficticios": "Use fictional data only", "Agregando…": "Adding…", "Agregar nota": "Add note",
  "Historial ({n})": "History ({n})",
  "La prioridad quedó en": "The priority stayed at", "La prioridad pasó de {before} a": "The priority went from {before} to",
  "Impacto: de {before} a {after}.": "Impact: from {before} to {after}.", "Urgencia: de {before} a {after}.": "Urgency: from {before} to {after}.", "Motivo: {reason}": "Reason: {reason}",
  "Ticket ficticio inicial.": "Fictional starting ticket.", "Ticket creado.": "Ticket created.", "Nota interna agregada.": "Internal note added.", "Estado cambiado a «{status}».": "Status changed to “{status}”.",

  // Suggestion
  "Lo escribió un modelo de IA": "Written by an AI model", "Lo escribieron reglas fijas, sin IA": "Written by fixed rules, no AI", "Origen no informado": "Source not reported",
  "Sugerencia de triaje": "Triage suggestion", "Prioridad {priority}": "{priority} priority",
  "Impacto {impact}, urgencia {urgency}.": "Impact {impact}, urgency {urgency}.", "Por {why}.": "Because of {why}.",
  "Ninguna palabra cambia la prioridad: sale del impacto y la urgencia que cargaste.": "No word changes the priority. It comes from the impact and urgency you set.",
  "No citó palabras del ticket: revísala con más cuidado.": "It didn't quote any words from the ticket, so check it more carefully.",
  "Categoría: {category}.": "Category: {category}.", "Categoría: {category}, por {why}.": "Category: {category}, because of {why}.",
  "Ver la sugerencia completa": "See the full suggestion", "Resumen": "Summary", "Posible causa": "Possible cause", "Área responsable": "Responsible team",
  "Respuesta para el usuario": "Reply to the user", "Confianza que declara el modelo": "Confidence stated by the model", "Datos que faltan": "Missing information", "Pasos sugeridos": "Suggested steps",
  "Solicitud relacionada con {category}.": "Request about {category}.",
  "Las reglas no diagnostican la causa. Hace falta una revisión técnica.": "The rules don't diagnose the cause. It needs a technical review.",
  "Confirmar alcance del incidente con el solicitante.": "Confirm the scope of the incident with the requester.",
  "Reproducir o verificar el problema reportado.": "Reproduce or verify the reported problem.",
  "Registrar evidencia y escalar si no se resuelve en primera línea.": "Record the evidence and escalate it if first-line support can't solve it.",
  "Hola, recibimos tu solicitud y vamos a revisarla para darte una respuesta lo antes posible.": "Hi, we've received your request and will get back to you as soon as possible.",
  "El modelo configurado no está disponible. Respondieron las reglas.": "The configured model isn't available. The rules answered instead.",
  "La respuesta de la IA no tuvo el formato esperado. Respondieron las reglas.": "The AI response didn't have the expected format. The rules answered instead.",
  "No se pudo analizar el ticket con Gemini. Respondieron las reglas.": "Gemini couldn't analyze the ticket. The rules answered instead.",

  // New ticket
  "un título de 5 letras o más": "a title of at least 5 characters", "una descripción de 20 letras o más": "a description of at least 20 characters", "quién lo pide": "who is asking", "su área": "their department",
  "Empieza con un ejemplo o escribe un caso inventado.": "Start with an example or make up a case.", "Limpiar": "Clear",
  "Qué pasa": "What's wrong", "Cuéntalo con detalle": "Describe it in detail", "Quién lo pide": "Who is asking", "Área": "Department",
  "No sabemos si el análisis está disponible. Recarga la página antes de seguir.": "We can't tell whether the analysis is available. Reload the page before you continue.",
  "Hoy la sugerencia sale de reglas fijas. Nada de lo que escribas se envía a un modelo de IA.": "Right now the suggestion comes from fixed rules. Nothing you write is sent to an AI model.",
  "El título, la descripción y el área se envían a Google Gemini. Usa solo datos ficticios.": "The title, description and department are sent to Google Gemini. Use fictional data only.",
  "Condiciones de Google": "Google's terms", "Falta {list}.": "Still needed: {list}.",
  "Ticket impreso": "Printed ticket", "Tu ticket se imprime aquí": "Your ticket prints here",
  "Completa el formulario y pide la sugerencia. Después decides si la aceptas o la corriges.": "Fill in the form and ask for a suggestion. Then you decide whether to accept it or correct it.",
  "¿Estás de acuerdo? Para corregirla, cambia el impacto o la urgencia.": "Do you agree? To correct it, change the impact or urgency.",
  "Se guarda tu criterio. La sugerencia original queda en el ticket.": "Your decision is the one that's saved. The original suggestion stays on the ticket.",
  "Imprimiendo…": "Printing…", "Colgar en el riel": "Hang it on the rail",

  // Pages
  "Cierre del turno": "End of shift", "Tickets registrados": "Tickets logged", "Abiertos": "Open", "En progreso": "In progress", "Resueltos": "Resolved", "Creados con sugerencia": "Created with a suggestion",
  "Por categoría": "By category", "Cuántos hay de cada prioridad": "How many of each priority", "Para mirar antes de irse": "Check these before you leave",
  "No quedan tickets críticos ni de prioridad alta.": "No critical or high-priority tickets left.",
  "Cada categoría tiene su cinta": "Every category has its own tape", "La atiende {area}.": "Handled by {area}.",
  "Cómo funciona esta demo": "How this demo works", "De dónde salen las sugerencias": "Where the suggestions come from", "Ahora responde": "Answering now", "Sin datos": "No data", "Reglas fijas": "Fixed rules", "Modelo de IA": "AI model", "Ninguno": "None",
  "Todavía no pudimos consultar el estado del análisis.": "We haven't been able to check the analysis status yet.",
  "Son listas de palabras escritas a mano. «Caído» sube la prioridad a crítica y «bloqueado» a alta. No interpretan contexto, así que se equivocan con frases ambiguas.": "They are hand-written word lists. “Is down” raises the priority to critical and “locked” to high. They don't understand context, so ambiguous sentences can fool them.",
  "Cada análisis intenta usar Gemini desde el servidor. Si falla, responden las reglas y la nota lo aclara.": "Each analysis tries Gemini from the server. If it fails, the rules answer and the note says so.",
  "Las palabras marcadas siempre están en el ticket. Si un modelo cita algo que no aparece en el texto, la cita se descarta.": "Marked words are always in the ticket. If a model quotes something that isn't in the text, the quote is discarded.",
  "Quién decide": "Who decides",
  "Una persona acepta o corrige cada sugerencia. La prioridad se calcula con el impacto y la urgencia que esa persona confirma, y el historial guarda los valores anteriores y el motivo.": "A person accepts or corrects every suggestion. The priority is worked out from the impact and urgency that person confirms, and the history keeps the previous values and the reason.",
  "Qué pasa con tus datos": "What happens to your data",
  "Tienes un espacio propio con ocho tickets ficticios. Nadie más lo ve y vence en una hora. No cargues datos reales.": "You get your own space with eight fictional tickets. Nobody else can see it, and it expires after an hour. Don't enter real data.",

  // Evaluation and Workers AI
  "El título, la descripción y el área los lee un modelo de IA en Cloudflare, que no los usa para entrenar. Usa solo datos ficticios.": "An AI model on Cloudflare reads the title, description and department. Cloudflare doesn't train on them. Use fictional data only.",
  "La IA ya usó su cupo gratuito de hoy. Respondieron las reglas.": "The AI has used up today's free allowance. The rules answered instead.",
  "La IA no respondió a tiempo o respondió mal. Respondieron las reglas.": "The AI didn't answer in time, or its answer couldn't be used. The rules answered instead.",
  "Gemma 4 lee el título, la descripción y el área, y propone categoría, impacto y urgencia. La prioridad la calcula el servidor. Si el modelo falla o se agota el cupo gratuito del día, responden reglas fijas y la nota lo aclara.": "Gemma 4 reads the title, description and department, and suggests a category, impact and urgency. The server works out the priority. If the model fails or the day's free allowance runs out, fixed rules answer and the note says so.",
  "Cuánto acierta": "How often it gets it right",
  "Resultados de la evaluación": "Evaluation results",
  "Son {n} tickets ficticios en español. La respuesta esperada de cada uno quedó escrita antes de consultar a los modelos.": "These are {n} fictional tickets in Spanish. The expected answer for each one was written down before asking any model.",
  "Acertó la prioridad": "Got the priority right",
  "Acertó la categoría": "Got the category right",
  "Dejó pasar un caso urgente": "Missed an urgent case",
  "Dio una falsa alarma": "Raised a false alarm",
  "{a} de {b}": "{a} of {b}",
  "Las reglas parten de impacto y urgencia medios porque nadie los cargó. Con una persona que los elige, aciertan más. gpt-oss devolvió {n} respuestas que no se pudieron leer y cuentan como error.": "The rules start from medium impact and urgency because nobody entered them. They do better when a person sets them. gpt-oss returned {n} answers that couldn't be read, and those count as errors.",
  "Los {n} casos de Gemma": "Gemma's {n} cases",
  "Los {n} casos en que Gemma no coincidió": "The {n} cases where Gemma disagreed",
  "Ver solo los desacuerdos": "Show disagreements only",
  "Ver todos los casos": "Show every case",
  "Caso claro": "Clear case",
  "Dice que ya se resolvió": "Says it's already solved",
  "Palabras que confunden": "Misleading words",
  "Tono que no coincide": "Tone doesn't match",
  "Faltan datos": "Missing details",
  "Intenta darle órdenes a la IA": "Tries to give the AI orders",
  "Esperado: {priority}, {category}.": "Expected: {priority}, {category}.",
  "Gemma: {priority}, {category}.": "Gemma: {priority}, {category}.",
  "Medido el {date} con el mismo texto de instrucciones que usa esta demo. Es una muestra chica y escrita para probar: no predice el resultado con tickets reales.": "Measured on {date} with the same instructions this demo uses. It's a small sample written for testing, so it doesn't predict results on real tickets.",

  // Values
  "Baja": "Low", "Media": "Medium", "Alta": "High", "Crítica": "Critical", "Bajo": "Low", "Medio": "Medium", "Alto": "High",
  "Abierto": "Open", "Esperando usuario": "Waiting for user", "Resuelto": "Resolved", "Cerrado": "Closed",
  "Correo": "Email", "Llamada": "Phone call", "Presencial": "In person", "Sistema interno": "Internal system",
  "Red e Internet": "Network and internet", "Accesos y usuarios": "Access and accounts", "Impresoras": "Printers", "Correo electrónico": "Email accounts", "CRM o sistema interno": "CRM or internal system", "Seguridad": "Security", "Otro": "Other",
  "Infraestructura": "Infrastructure", "Mesa de ayuda": "Help desk", "Aplicaciones": "Applications",
  "Compras": "Purchasing", "Recepción": "Front desk", "Ventas": "Sales", "Dirección": "Management", "Finanzas": "Finance", "Administración": "Administration", "Recursos Humanos": "Human Resources",
  "Sin fecha": "No date", "recién": "just now",
  "Conexión, WiFi, cableado y equipos de red.": "Connection, Wi-Fi, cabling and network equipment.", "Computadoras, monitores y periféricos.": "Computers, monitors and peripherals.",
  "Instalación, licencias y errores de programas.": "Software installation, licenses and errors.", "Altas, bajas, permisos y cuentas bloqueadas.": "New and removed accounts, permissions and lockouts.",
  "Impresoras, tóner y colas de impresión.": "Printers, toner and print queues.", "Casillas, firmas y envío de mensajes.": "Mailboxes, signatures and message delivery.",
  "Sistemas que usa la operación todos los días.": "Systems the operation uses every day.", "Mensajes sospechosos, virus y accesos indebidos.": "Suspicious messages, viruses and unauthorized access.",
  "Pedidos que no entran en las demás categorías.": "Requests that don't fit the other categories.",

  // Starting tickets
  "La notebook tarda en abrir planillas": "Laptop takes ages to open spreadsheets", "La notebook está lenta desde ayer. Abrir una planilla grande le lleva varios minutos.": "The laptop has been slow since yesterday. A large spreadsheet takes several minutes to open.",
  "Sistema de turnos caído en recepción": "Booking system is down at the front desk", "El sistema de turnos está caído. Recepción anota a mano y hay gente esperando.": "The booking system is down. The front desk is writing everything by hand and people are waiting.",
  "Usuario bloqueado después de tres intentos": "Account locked after three attempts", "Mi usuario quedó bloqueado y no puedo trabajar. Necesito entrar antes del mediodía.": "My account is locked and I can't work. I need to get in before noon.",
  "WiFi intermitente en la sala de reuniones": "Wi-Fi keeps dropping in the meeting room", "La conexión WiFi se corta cada diez minutos en la sala de reuniones del primer piso.": "The Wi-Fi connection drops every ten minutes in the first-floor meeting room.",
  "Permiso de lectura para una carpeta": "Read permission for a folder", "Necesito permiso de lectura en la carpeta de cierres. Falta que mi responsable lo confirme.": "I need read access to the closing reports folder. My manager still has to confirm it.",
  "Actualizar la firma del correo": "Update the email signature", "Cambió el teléfono del área y hay que actualizar la firma del correo de cinco personas.": "Our department's phone number changed, and five people need a new email signature.",
  "Impresora de administración sin tóner": "Administration printer is out of toner", "La impresora avisa que no tiene tóner y las hojas salen en blanco.": "The printer says it has no toner and the pages come out blank.",
  "Alta de usuario para una pasante": "New account for an intern", "Empieza una pasante el lunes. Necesita usuario, correo y acceso a la carpeta del área.": "An intern starts on Monday. They need an account, email and access to the department folder.",

  // Errors
  "No hay conexión con el servidor. Revisa tu red y vuelve a intentar.": "Can't reach the server. Check your connection and try again.",
  "No se guardó: tu espacio de prueba venció.": "Not saved: your demo space has expired.", "No se pudo completar la operación.": "That didn't work. Please try again.",
  "Categoría no encontrada.": "Category not found.", "Datos inválidos.": "Invalid data.",
  "El análisis venció o no coincide con el ticket. Vuelve a pedirlo.": "The suggestion expired or doesn't match the ticket. Ask for it again.",
  "El servicio no está disponible.": "The service isn't available.", "Este análisis ya está vinculado a otro triaje.": "This suggestion is already linked to another triage.",
  "Ticket no encontrado.": "Ticket not found.", "La demo alcanzó su cupo diario.": "The demo has reached its daily limit.", "Límite de este espacio de prueba alcanzado.": "This demo space has reached its limit.",
};

const isLang = value => value === "es" || value === "en";
const listeners = new Set();
let current = initial();

function initial() {
  if (typeof window === "undefined") return "es";
  const wanted = new URLSearchParams(window.location.search).get("lang");
  if (isLang(wanted)) { remember(wanted); return wanted; }
  try { const saved = localStorage.getItem("lang"); if (isLang(saved)) return saved; } catch { /* Storage can be blocked. */ }
  return "es";
}
function remember(lang) { try { localStorage.setItem("lang", lang); } catch { /* Lasts until the page is closed. */ } }

export const getLang = () => current;
export function setLang(lang) {
  current = lang;
  remember(lang);
  const url = new URL(window.location.href);
  if (url.searchParams.has("lang")) { url.searchParams.set("lang", lang); window.history.replaceState(null, "", url); }
  listeners.forEach(listener => listener());
}
// App subscribes and everything below it renders again, so t() can be called anywhere.
export const useLang = () => useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, getLang);

export function t(text, values = {}) {
  const template = current === "en" ? english[text] ?? text : text;
  return template?.replace(/\{(\w+)\}/g, (whole, name) => name in values ? String(values[name]) : whole);
}
export const quote = text => current === "en" ? `“${text}”` : `«${text}»`;
