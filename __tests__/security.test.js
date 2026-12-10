/**
 * @jest-environment node
 */
// Tests de seguridad: intentan romper las rutas de la API como lo haría un atacante.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { requireAdmin, parseImageDataUrl, safeFileName, safeSlug, safeHref } from '../utils/security';
import uploadHandler from '../pages/api/upload';
import readHandler from '../pages/api/case/read';
import autopostHandler from '../pages/api/autopost';

function mockRes() {
  const res = { statusCode: 200, body: undefined };
  res.status = (c) => ((res.statusCode = c), res);
  res.json = (b) => ((res.body = b), res);
  res.end = () => res;
  return res;
}
const req = (over = {}) => ({ method: 'POST', headers: {}, query: {}, body: {}, socket: { remoteAddress: '1.2.3.4' }, ...over });

// PNG mínimo válido (1x1)
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const ENV = { ...process.env };
beforeEach(() => {
  process.env = { ...ENV, NODE_ENV: 'test', ADMIN_TOKEN: 'secreto-de-prueba' };
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  process.env = ENV;
  jest.restoreAllMocks();
});

describe('requireAdmin (fail-closed)', () => {
  test('en producción las rutas de admin no existen', () => {
    process.env.NODE_ENV = 'production';
    const res = mockRes();
    expect(requireAdmin(req({ headers: { 'x-admin-token': 'secreto-de-prueba' } }), res)).toBe(false);
    expect(res.statusCode).toBe(404);
  });

  test('sin ADMIN_TOKEN configurado se deniega (antes se permitía)', () => {
    delete process.env.ADMIN_TOKEN;
    const res = mockRes();
    expect(requireAdmin(req(), res)).toBe(false);
    expect(res.statusCode).toBe(503);
  });

  test('token incorrecto o enviado por la URL → 401', () => {
    let res = mockRes();
    expect(requireAdmin(req({ headers: { 'x-admin-token': 'adivinando' } }), res)).toBe(false);
    expect(res.statusCode).toBe(401);
    res = mockRes();
    expect(requireAdmin(req({ query: { token: 'secreto-de-prueba' } }), res)).toBe(false);
    expect(res.statusCode).toBe(401);
  });

  test('token correcto en la cabecera → pasa', () => {
    expect(requireAdmin(req({ headers: { 'x-admin-token': 'secreto-de-prueba' } }), mockRes())).toBe(true);
  });
});

describe('/api/upload', () => {
  let tmp;
  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'upload-'));
    jest.spyOn(process, 'cwd').mockReturnValue(tmp);
  });
  afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const auth = { 'x-admin-token': 'secreto-de-prueba' };

  test('path traversal: el nombre ../../ no sale de la carpeta del proyecto', async () => {
    const res = mockRes();
    await uploadHandler(
      req({ headers: auth, body: { slug: '../../pages', files: [{ name: '../../../pages/evil.js', dataUrl: PNG }] } }),
      res
    );
    expect(res.statusCode).toBe(200);
    expect(res.body.written).toEqual(['/projects/------pages/evil.png']);
    expect(fs.existsSync(path.join(tmp, 'pages'))).toBe(false);
    expect(fs.existsSync(path.join(tmp, 'public', 'projects', '------pages', 'evil.png'))).toBe(true);
  });

  test('rechaza SVG (puede llevar JavaScript)', async () => {
    const svg = 'data:image/svg+xml;base64,' + Buffer.from('<svg onload="alert(1)"/>').toString('base64');
    const res = mockRes();
    await uploadHandler(req({ headers: auth, body: { slug: 'x', files: [{ name: 'a.svg', dataUrl: svg }] } }), res);
    expect(res.statusCode).toBe(400);
  });

  test('rechaza un archivo que dice ser PNG pero no lo es', async () => {
    const fake = 'data:image/png;base64,' + Buffer.from('<?php system($_GET["c"]); ?>').toString('base64');
    const res = mockRes();
    await uploadHandler(req({ headers: auth, body: { slug: 'x', files: [{ name: 'a.png', dataUrl: fake }] } }), res);
    expect(res.statusCode).toBe(400);
    expect(fs.existsSync(path.join(tmp, 'public'))).toBe(false);
  });

  test('sin token no se escribe nada', async () => {
    const res = mockRes();
    await uploadHandler(req({ body: { slug: 'x', files: [{ name: 'a.png', dataUrl: PNG }] } }), res);
    expect(res.statusCode).toBe(401);
    expect(fs.existsSync(path.join(tmp, 'public'))).toBe(false);
  });
});

describe('/api/case/read', () => {
  test('slug con ../ no puede leer otros archivos', async () => {
    const res = mockRes();
    await readHandler(req({ method: 'GET', headers: { 'x-admin-token': 'secreto-de-prueba' }, query: { slug: '../../.env' } }), res);
    expect(res.statusCode).toBe(404);
    expect(JSON.stringify(res.body)).not.toMatch(/[\\/]/); // sin rutas internas en la respuesta
  });
});

describe('/api/autopost (gasta saldo de la API)', () => {
  test('sin clave configurada responde 503 sin llamar a nadie', async () => {
    delete process.env.XAI_API_KEY;
    global.fetch = jest.fn();
    const res = mockRes();
    await autopostHandler(req({ body: { topic: 'Cafetería', socket: {} } }), res);
    expect(res.statusCode).toBe(503);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('rechaza textos demasiado largos antes de llamar a la API', async () => {
    process.env.XAI_API_KEY = 'clave-falsa';
    global.fetch = jest.fn();
    const res = mockRes();
    await autopostHandler(req({ headers: { 'x-forwarded-for': '9.9.9.9' }, body: { topic: 'a'.repeat(5000) } }), res);
    expect(res.statusCode).toBe(400);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('solo devuelve los campos esperados del modelo', async () => {
    process.env.XAI_API_KEY = 'clave-falsa';
    const model = { caption: 'Hola', hashtags: ['a'], hook: 'h', tip: 't', extra: '<script>' };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [{ message: { content: JSON.stringify(model) } }] })
    });
    const res = mockRes();
    await autopostHandler(req({ headers: { 'x-forwarded-for': '8.8.8.8' }, body: { topic: 'Cafetería' } }), res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ caption: 'Hola', hashtags: ['a'], hook: 'h', tip: 't' });
  });
});

describe('utilidades', () => {
  test('safeHref bloquea javascript: y data:', () => {
    expect(safeHref('javascript:alert(1)')).toBe('#');
    expect(safeHref(' JaVaScRiPt:alert(1)')).toBe('#');
    expect(safeHref('data:text/html,<script>')).toBe('#');
    expect(safeHref('//evil.com')).toBe('#');
    expect(safeHref('https://portfoliosaraabreu.com')).toBe('https://portfoliosaraabreu.com');
    expect(safeHref('/galeria')).toBe('/galeria');
  });

  test('safeFileName y safeSlug eliminan rutas y caracteres peligrosos', () => {
    expect(safeFileName('..\\..\\win.ini', 'png')).toBe('win.png');
    expect(safeFileName('foto final (1).JPG', 'jpg')).toBe('foto-final--1-.jpg');
    expect(safeSlug('../etc/passwd')).toBe('---etc-passwd');
  });

  test('parseImageDataUrl verifica el tipo real por sus bytes', () => {
    expect(parseImageDataUrl(PNG, 1000)).toMatchObject({ mime: 'image/png', ext: 'png' });
    expect(parseImageDataUrl(PNG, 10)).toBeNull(); // demasiado grande
    expect(parseImageDataUrl('data:image/gif;base64,R0lGODlh', 1000)).toBeNull(); // tipo no permitido
  });
});
