import React from 'react';
import { render, screen, fireEvent, waitForElementToBeRemoved } from '@testing-library/react';

jest.mock('next/router', () => ({
  useRouter: () => ({ asPath: '/galeria', pathname: '/galeria', push: jest.fn() })
}));

import Home from '../pages/index';
import GaleriaHall from '../pages/galeria/index';
import Sesiones from '../pages/galeria/sesiones';
import { SALAS } from '../data/galeria';

describe('Home', () => {
  test('muestra el titular principal', async () => {
    render(<Home />);
    const heading = await screen.findByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/Construyo lo que/i);
  });

  test('el nav enlaza a la galería y el CTA abre el email', async () => {
    render(<Home />);
    const galeria = await screen.findAllByRole('link', { name: /^Galería$/i });
    expect(galeria[0]).toHaveAttribute('href', '/galeria');
    expect(screen.getByRole('link', { name: /Hablemos/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:')
    );
  });

  test('incluye Qubia Craft y la franja de fotografía', async () => {
    render(<Home />);
    expect(await screen.findByText('Qubia Craft')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Entrar a la galería/i })).toHaveAttribute(
      'href',
      '/galeria'
    );
  });
});

describe('Proyectos · Cómo lo pensé', () => {
  test('abre y cierra los tres bloques del proyecto', async () => {
    render(<Home />);
    const toggles = await screen.findAllByRole('button', { name: /Cómo lo pensé/i });
    expect(toggles).toHaveLength(4);
    expect(screen.queryByRole('region', { name: /Cómo lo pensé/i })).not.toBeInTheDocument();

    fireEvent.click(toggles[1]);
    const panel = screen.getByRole('region', { name: /Cómo lo pensé: Qubia Craft/i });
    expect(panel).toHaveTextContent('Mi parte');
    expect(panel).toHaveTextContent('Qué cambió');
    expect(panel).toHaveTextContent('La decisión difícil');
    expect(panel).toHaveTextContent(/menos de 2 minutos/);

    fireEvent.click(screen.getByRole('button', { name: /^Cerrar −$/ }));
    await waitForElementToBeRemoved(() => screen.queryByRole('region', { name: /Cómo lo pensé/i }));
  });
});

describe('Galería', () => {
  test('el recorrido enlaza a cada sala y a la artista', () => {
    render(<GaleriaHall />);
    SALAS.forEach((s) => {
      expect(
        screen.getAllByRole('link').some((a) => a.getAttribute('href') === `/galeria/${s.slug}`)
      ).toBe(true);
    });
    expect(
      screen.getAllByRole('link').some((a) => a.getAttribute('href') === '/galeria/la-artista')
    ).toBe(true);
  });

  test('todas las fotos tienen texto alternativo', () => {
    SALAS.flatMap((s) => s.fotos).forEach((f) => {
      expect(f.alt.length).toBeGreaterThan(10);
    });
  });
});

describe('Sesiones', () => {
  test('muestra los packs con precio y enlaces de reserva por email', () => {
    render(<Sesiones />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Retrato por encargo/i);
    ['120 €', '210 €', '380 €'].forEach((precio) => expect(screen.getByText(precio)).toBeInTheDocument());
    expect(screen.getByRole('link', { name: /Reservar el pack de 10 fotos por email/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:.*subject=Reserva%20%C2%B7%20Pack%20de%2010%20fotos$/)
    );
    expect(screen.getByRole('link', { name: /Reservar el pack de 10 fotos por WhatsApp/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/wa\.me\/\d+\?text=Hola%20Sara/)
    );
    expect(screen.getByRole('link', { name: /Estilo Urbana/ })).toHaveAttribute('href', '/galeria/retratos');
  });

  test('la galería enlaza a Sesiones desde el menú', async () => {
    render(<GaleriaHall />);
    const enlaces = await screen.findAllByRole('link', { name: /^Sesiones$/ });
    expect(enlaces[0]).toHaveAttribute('href', '/galeria/sesiones');
  });
});
