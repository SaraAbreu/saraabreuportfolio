import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CTASection from '../components/CTASection';

const rellenar = () => {
  fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Ana López' } });
  fireEvent.change(screen.getByLabelText('Tu email'), { target: { value: 'ana@example.com' } });
  fireEvent.change(screen.getByLabelText('Tu mensaje'), { target: { value: 'Quiero una web para mi cafetería.' } });
};

afterEach(() => {
  delete global.fetch;
});

describe('Formulario de contacto (home)', () => {
  test('se puede escribir y elegir una opción rellena el mensaje', () => {
    render(<CTASection />);
    fireEvent.click(screen.getByRole('button', { name: 'Una web' }));
    expect(screen.getByLabelText('Tu mensaje')).toHaveValue(
      'Quiero una web que transmita lo que hacemos y convierta visitas en clientes.'
    );
  });

  test('envía a /api/contact y muestra la confirmación', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    render(<CTASection />);
    rellenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByText('Mensaje enviado')).toBeInTheDocument();
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('/api/contact');
    expect(JSON.parse(opts.body)).toMatchObject({ name: 'Ana López', email: 'ana@example.com', website: '' });
  });

  test('si el envío no está disponible, ofrece WhatsApp y Gmail con el mensaje escrito', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ error: 'not_configured' }) });
    render(<CTASection />);
    rellenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(/tu mensaje no se pierde/i);
    const wa = screen.getAllByRole('link', { name: 'WhatsApp' }).find((a) => alerta.contains(a));
    expect(wa.getAttribute('href')).toContain(encodeURIComponent('Quiero una web para mi cafetería.'));
    expect(screen.getByRole('link', { name: 'Gmail' }).getAttribute('href')).toMatch(/^https:\/\/mail\.google\.com/);
  });

  test('muestra el error de validación del servidor', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, json: async () => ({ error: 'invalid_email' }) });
    render(<CTASection />);
    rellenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Revisa tu email/);
  });
});
