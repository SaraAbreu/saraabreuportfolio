// Formulario de contacto: recibe el mensaje y lo envía por email con Resend (https://resend.com).
// Variables en Vercel:
//   RESEND_API_KEY  (obligatoria)  clave de Resend
//   CONTACT_TO      (opcional)     a quién llega; por defecto tu email
//   CONTACT_FROM    (opcional)     remitente; por defecto el de pruebas de Resend
import checkRateLimit from '../../utils/rateLimiter';
import { sendError } from '../../utils/security';
import { EMAIL } from '../../utils/contact';

export const config = { api: { bodyParser: { sizeLimit: '20kb' } } };

const LIMITS = { name: 100, email: 200, topic: 60, message: 3000 };
const TOPICS = ['Proyecto web', 'App móvil', 'Automatización con IA', 'Sesión de fotografía', 'Hablemos'];
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

// Quita saltos de línea y caracteres de control: evita inyectar cabeceras en el email.
const oneLine = (v) => String(v || '').replace(/[\r\n\t\u0000-\u001f\u007f]+/g, ' ').trim();

export function validate(body = {}) {
  const name = oneLine(body.name);
  const email = oneLine(body.email);
  const topic = TOPICS.includes(body.topic) ? body.topic : 'Hablemos';
  const message = String(body.message || '').replace(/\u0000/g, '').trim();

  if (!name || name.length > LIMITS.name) return { error: 'invalid_name' };
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) return { error: 'invalid_email' };
  if (message.length < 10 || message.length > LIMITS.message) return { error: 'invalid_message' };
  return { data: { name, email, topic, message } };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const body = req.body || {};

  // Honeypot: campo invisible para personas. Si viene relleno, es un bot.
  // Respondemos "ok" para que no sepa que lo hemos detectado, pero no enviamos nada.
  if (body.website) return res.status(200).json({ ok: true });

  // Como mucho 5 mensajes cada 10 minutos por IP.
  if (!(await checkRateLimit(req, { prefix: 'contact', max: 5, windowSeconds: 600 }))) {
    return res.status(429).json({ error: 'rate_limited' });
  }

  const { data, error } = validate(body);
  if (error) return res.status(400).json({ error });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'not_configured' });

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO || EMAIL],
        reply_to: data.email, // al pulsar "Responder" le contestas directamente a la persona
        subject: `[Portfolio] ${data.topic} — ${data.name}`,
        // Solo texto plano: lo que escriba el visitante nunca se interpreta como HTML.
        text: `${data.message}\n\n—\n${data.name} <${data.email}>\nEnviado desde el formulario de portfoliosaraabreu.com`
      })
    });
    if (!response.ok) return sendError(res, 502, 'send_failed', await response.text());
    return res.status(200).json({ ok: true });
  } catch (err) {
    return sendError(res, 500, 'send_failed', err);
  }
}
