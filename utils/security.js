// utils/security.js
// Utilidades de seguridad compartidas por las rutas de /api.
import crypto from 'crypto';

// Compara dos secretos en tiempo constante (evita ataques de temporización).
// Se hashean antes para que ambos buffers tengan la misma longitud.
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// Protege las rutas de administración. Es "fail-closed": si algo falta, se deniega.
// - En producción no existen (404) salvo que ENABLE_ADMIN === 'true'.
// - Siempre exige ADMIN_TOKEN configurado y enviado en la cabecera x-admin-token
//   (nunca en la URL, que acaba en logs e historial).
// Devuelve true si la petición puede continuar; si no, ya ha respondido.
export function requireAdmin(req, res) {
  if (process.env.NODE_ENV === 'production' && process.env.ENABLE_ADMIN !== 'true') {
    res.status(404).json({ error: 'not_found' });
    return false;
  }
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    res.status(503).json({ error: 'admin_not_configured' });
    return false;
  }
  const provided = req.headers['x-admin-token'];
  if (typeof provided !== 'string' || !safeEqual(provided, expected)) {
    res.status(401).json({ error: 'unauthorized' });
    return false;
  }
  return true;
}

// Responde con un código de error genérico y deja el detalle solo en el log del servidor.
export function sendError(res, status, code, err) {
  if (err) console.error(`[api] ${code}:`, err);
  return res.status(status).json({ error: code });
}

// Slug seguro: solo letras, números, guion y guion bajo.
export function safeSlug(value) {
  return String(value || '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 80);
}

// Tipos de imagen permitidos, verificados por sus "magic bytes" (no por lo que diga el cliente).
// SVG queda fuera a propósito: puede contener JavaScript (XSS almacenado).
const IMAGE_SIGNATURES = {
  'image/png': { ext: 'png', test: (b) => b.length > 8 && b.readUInt32BE(0) === 0x89504e47 },
  'image/jpeg': { ext: 'jpg', test: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/webp': {
    ext: 'webp',
    test: (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP'
  }
};

// Valida un archivo enviado como data URL. Devuelve { buffer, mime, ext } o null.
export function parseImageDataUrl(dataUrl, maxBytes) {
  const match = /^data:([a-z/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (!match) return null;
  const mime = match[1];
  const sig = IMAGE_SIGNATURES[mime];
  if (!sig) return null;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > maxBytes) return null;
  if (!sig.test(buffer)) return null;
  return { buffer, mime, ext: sig.ext };
}

// Nombre de archivo seguro: sin rutas (../), sin caracteres raros y con la extensión real.
export function safeFileName(name, ext) {
  const base = String(name || '')
    .split(/[\\/]/)
    .pop()
    .replace(/\.[^.]*$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/^-+/, '')
    .slice(0, 60);
  return `${base || `img-${Date.now()}`}.${ext}`;
}

export { safeHref } from './safeHref';
