// Datos y enlaces de contacto, en un solo sitio.
// (Sin dependencias de Node: se usa también en el navegador.)

export const EMAIL = 'sarahernandez.online@gmail.com';
export const WHATSAPP = '34664771752'; // prefijo de país + número, solo dígitos

// Abre el programa de correo del visitante (si lo tiene configurado).
export const mailtoUrl = (asunto = '', cuerpo = '') =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

// Abre Gmail en el navegador con el mensaje escrito. Funciona aunque no haya programa de correo.
export const gmailUrl = (asunto = '', cuerpo = '') =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

// Abre un chat de WhatsApp con el mensaje escrito.
export const whatsappUrl = (texto = '') =>
  `https://wa.me/${WHATSAPP}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
