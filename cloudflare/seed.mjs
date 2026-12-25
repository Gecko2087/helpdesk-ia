// Fictional starting point for every visitor. The names match the categories the analysis can suggest.
export const seedCategories = [
  ['Red e Internet', '#2F5363', 'Infraestructura', 'Conexión, WiFi, cableado y equipos de red.'],
  ['Hardware', '#8A9EA3', 'Mesa de ayuda', 'Computadoras, monitores y periféricos.'],
  ['Software', '#64828C', 'Mesa de ayuda', 'Instalación, licencias y errores de programas.'],
  ['Accesos y usuarios', '#C98A1E', 'Mesa de ayuda', 'Altas, bajas, permisos y cuentas bloqueadas.'],
  ['Impresoras', '#486152', 'Mesa de ayuda', 'Impresoras, tóner y colas de impresión.'],
  ['Correo electronico', '#A5B9BD', 'Mesa de ayuda', 'Casillas, firmas y envío de mensajes.'],
  ['CRM o sistema interno', '#12252F', 'Aplicaciones', 'Sistemas que usa la operación todos los días.'],
  ['Seguridad', '#8A5A0A', 'Infraestructura', 'Mensajes sospechosos, virus y accesos indebidos.'],
  ['Otro', '#5F6B73', 'Mesa de ayuda', 'Pedidos que no entran en las demás categorías.'],
];

export const seedTickets = [
  { minutesAgo: 8, status: 'open', category: 'Hardware', impact: 'medium', urgency: 'medium', channel: 'whatsapp', requester: 'Carla Demo', area: 'Compras',
    title: 'La notebook tarda en abrir planillas', description: 'La notebook está lenta desde ayer. Abrir una planilla grande le lleva varios minutos.' },
  { minutesAgo: 35, status: 'in_progress', category: 'CRM o sistema interno', impact: 'high', urgency: 'high', channel: 'presencial', requester: 'Bruno Demo', area: 'Recepción',
    title: 'Sistema de turnos caído en recepción', description: 'El sistema de turnos está caído. Recepción anota a mano y hay gente esperando.' },
  { minutesAgo: 50, status: 'open', category: 'Accesos y usuarios', impact: 'medium', urgency: 'medium', channel: 'email', requester: 'Lucía Demo', area: 'Ventas',
    title: 'Usuario bloqueado después de tres intentos', description: 'Mi usuario quedó bloqueado y no puedo trabajar. Necesito entrar antes del mediodía.' },
  { minutesAgo: 95, status: 'in_progress', category: 'Red e Internet', impact: 'high', urgency: 'medium', channel: 'llamada', requester: 'Tomás Demo', area: 'Dirección',
    title: 'WiFi intermitente en la sala de reuniones', description: 'La conexión WiFi se corta cada diez minutos en la sala de reuniones del primer piso.' },
  { minutesAgo: 160, status: 'waiting_user', category: 'Accesos y usuarios', impact: 'low', urgency: 'high', channel: 'sistema_interno', requester: 'Inés Demo', area: 'Finanzas',
    title: 'Permiso de lectura para una carpeta', description: 'Necesito permiso de lectura en la carpeta de cierres. Falta que mi responsable lo confirme.' },
  { minutesAgo: 300, status: 'open', category: 'Correo electronico', impact: 'low', urgency: 'low', channel: 'email', requester: 'Pablo Demo', area: 'Marketing',
    title: 'Actualizar la firma del correo', description: 'Cambió el teléfono del área y hay que actualizar la firma del correo de cinco personas.' },
  { minutesAgo: 1400, status: 'resolved', category: 'Impresoras', impact: 'medium', urgency: 'medium', channel: 'presencial', requester: 'Marta Demo', area: 'Administración',
    title: 'Impresora de administración sin tóner', description: 'La impresora avisa que no tiene tóner y las hojas salen en blanco.' },
  { minutesAgo: 2900, status: 'closed', category: 'Accesos y usuarios', impact: 'low', urgency: 'medium', channel: 'email', requester: 'Nora Demo', area: 'Recursos Humanos',
    title: 'Alta de usuario para una pasante', description: 'Empieza una pasante el lunes. Necesita usuario, correo y acceso a la carpeta del área.' },
];
