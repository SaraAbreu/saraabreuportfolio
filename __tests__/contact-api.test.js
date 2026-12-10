/**
 * @jest-environment node
 */
import handler, { validate } from '../pages/api/contact';

function mockRes() {
  const res = { statusCode: 200, body: undefined };
  res.status = (c) => ((res.statusCode = c), res);
  res.json = (b) => ((res.body = b), res);
  return res;
}
let ip = 0;
const req = (body) => ({ method: 'POST', headers: { 'x-forwarded-for': `10.0.0.${++ip}` }, body, socket: {} });
const valido = { name: 'Ana', email: 'ana@example.com', topic: 'Proyecto web', message: 'Quiero una web para mi cafetería.' };

const ENV = { ...process.env };
beforeEach(() => {
  process.env = { ...ENV, RESEND_API_KEY: 're_prueba' };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => '' });
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  process.env = ENV;
  jest.restoreAllMocks();
});

describe('/api/contact', () => {
  test('envía el email en texto plano, con reply_to del visitante', async () => {
    const res = mockRes();
    await handler(req(valido), res);
    expect(res.statusCode).toBe(200);
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    const body = JSON.parse(opts.body);
    expect(body.reply_to).toBe('ana@example.com');
    expect(body.subject).toBe('[Portfolio] Proyecto web — Ana');
    expect(body.html).toBeUndefined();
  });

  test('honeypot: un bot recibe "ok" pero no se envía nada', async () => {
    const res = mockRes();
    await handler(req({ ...valido, website: 'http://spam.example' }), res);
    expect(res.statusCode).toBe(200);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('inyección de cabeceras: los saltos de línea del nombre se eliminan', () => {
    const { data } = validate({ ...valido, name: 'Ana\r\nBcc: victima@example.com' });
    expect(data.name).toBe('Ana Bcc: victima@example.com');
    expect(data.name).not.toMatch(/[\r\n]/);
  });

  test('rechaza datos inválidos o enormes', () => {
    expect(validate({ ...valido, email: 'no-es-un-email' }).error).toBe('invalid_email');
    expect(validate({ ...valido, email: 'a@b.com\nBcc:x@y.com' }).error).toBe('invalid_email');
    expect(validate({ ...valido, name: '' }).error).toBe('invalid_name');
    expect(validate({ ...valido, message: 'hola' }).error).toBe('invalid_message');
    expect(validate({ ...valido, message: 'x'.repeat(3001) }).error).toBe('invalid_message');
    expect(validate({ ...valido, topic: '<script>' }).data.topic).toBe('Hablemos');
  });

  test('sin RESEND_API_KEY responde 503 (el formulario ofrece WhatsApp/Gmail)', async () => {
    delete process.env.RESEND_API_KEY;
    const res = mockRes();
    await handler(req(valido), res);
    expect(res.statusCode).toBe(503);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('límite: a partir del 6.º mensaje en 10 minutos desde la misma IP → 429', async () => {
    const mismaIp = { method: 'POST', headers: { 'x-forwarded-for': '203.0.113.7' }, body: valido, socket: {} };
    const codigos = [];
    for (let i = 0; i < 6; i++) {
      const res = mockRes();
      await handler(mismaIp, res);
      codigos.push(res.statusCode);
    }
    expect(codigos).toEqual([200, 200, 200, 200, 200, 429]);
  });

  test('si Resend falla, no se filtra el detalle al cliente', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, text: async () => 'API key re_secreta inválida' });
    const res = mockRes();
    await handler(req(valido), res);
    expect(res.statusCode).toBe(502);
    expect(res.body).toEqual({ error: 'send_failed' });
  });
});
