// Solo permite enlaces http(s), mailto o relativos. Bloquea javascript:, data:, etc.
// Archivo aparte (sin dependencias de Node) para poder usarlo también en el navegador.
export function safeHref(url) {
  const u = String(url || '').trim();
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[/#]/.test(u) && !u.startsWith('//')) return u;
  return '#';
}
