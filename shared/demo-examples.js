export const examples = [
  {
    label: 'CRM',
    title: 'No puedo ingresar al CRM',
    description: 'El sistema indica usuario bloqueado y no puedo trabajar desde esta mañana.',
    requesterName: 'Usuario Demo',
    requesterArea: 'Ventas',
    sourceChannel: 'email',
    impact: 'medium',
    urgency: 'high',
  },
  {
    label: 'Internet',
    title: 'No tengo internet',
    description: 'No tengo conexión a internet en mi computadora desde esta mañana.',
    requesterName: 'Usuario Demo',
    requesterArea: 'Administración',
    sourceChannel: 'whatsapp',
    impact: 'high',
    urgency: 'medium',
  },
  {
    label: 'Impresora',
    title: 'Impresora no responde',
    description: 'La impresora de administración no responde al enviar documentos.',
    requesterName: 'Usuario Demo',
    requesterArea: 'Administración',
    sourceChannel: 'presencial',
    impact: 'medium',
    urgency: 'medium',
  },
];

export const examplesEn = [
  { ...examples[0], title: 'I can’t get into the CRM', description: 'It says my account is locked and I can’t work. It has been like this since this morning.', requesterName: 'Demo User', requesterArea: 'Sales' },
  { ...examples[1], title: 'No internet on my computer', description: 'My computer has had no internet connection since this morning.', requesterName: 'Demo User', requesterArea: 'Administration' },
  { ...examples[2], label: 'Printer', title: 'Printer is not responding', description: 'The administration printer does nothing when I send documents to it.', requesterName: 'Demo User', requesterArea: 'Administration' },
];
