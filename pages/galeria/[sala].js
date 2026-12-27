import { useMemo } from 'react';
import GaleriaLayout from '../../components/galeria/GaleriaLayout';
import Recorrido from '../../components/galeria/Recorrido';
import { SALAS, getSala } from '../../data/galeria';

// Agrupa las fotos de la sala en alas (una por categoría) y numera las obras.
function montarAlas(sala) {
  const grupos = sala.categorias?.length
    ? sala.categorias.map((c) => ({
        id: c.id,
        label: c.label,
        titulo: c.titulo || c.label,
        texto: c.texto,
        lugar: c.lugar || null,
        anio: c.anio || null,
        creditos: c.creditos || null,
        serie: c.titulo || `Serie ${c.label}`,
        fotos: sala.fotos.filter((f) => f.categoria === c.id)
      }))
    : [{ id: sala.slug, label: sala.titulo, titulo: sala.titulo, texto: null, lugar: null, anio: null, creditos: null, serie: sala.titulo, fotos: sala.fotos }];

  let n = 0;
  return grupos
    .filter((g) => g.fotos.length)
    .map((g) => ({ ...g, obras: g.fotos.map((foto) => ({ foto, serie: g.serie, indice: n++ })) }));
}

export default function Sala({ sala, siguiente }) {
  const alas = useMemo(() => montarAlas(sala), [sala]);

  return (
    <GaleriaLayout title={`Sala ${sala.numero} · ${sala.titulo}`} description={sala.intro}>
      {/* key: al pasar de una sala a otra, el recorrido empieza de cero */}
      <Recorrido key={sala.slug} sala={sala} alas={alas} siguiente={siguiente} />
    </GaleriaLayout>
  );
}

export function getStaticPaths() {
  return { paths: SALAS.map((s) => ({ params: { sala: s.slug } })), fallback: false };
}

export function getStaticProps({ params }) {
  const sala = getSala(params.sala);
  const i = SALAS.indexOf(sala);
  const next = SALAS[i + 1];
  const siguiente = next
    ? { href: `/galeria/${next.slug}`, titulo: next.titulo }
    : { href: '/galeria/la-artista', titulo: 'La artista' };
  return { props: { sala, siguiente } };
}
