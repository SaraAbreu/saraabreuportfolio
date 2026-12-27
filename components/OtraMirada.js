import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { SALAS } from '../data/galeria';

// Franja oscura en la home: una obra protagonista a la izquierda y, a la derecha,
// el texto de sala con dos obras más pequeñas. Ninguna foto se recorta.

const buscar = (titulo) => {
  for (const sala of SALAS) {
    const foto = sala.fotos.find((f) => f.titulo === titulo);
    if (foto) return { ...foto, sala: sala.titulo, numeroSala: sala.numero, slug: sala.slug };
  }
  return null;
};

// Cambia los títulos para colgar otras obras (deben existir en data/galeria.js).
// La protagonista funciona mejor en vertical; las secundarias admiten cualquier formato.
const protagonista = buscar('Quieto entre la prisa');
const secundarias = ['El punto', 'Viento'].map(buscar).filter(Boolean);

const totalObras = SALAS.reduce((n, s) => n + s.fotos.length, 0);

function Obra({ obra, numero, sizes, grande = false, className = '', style }) {
  return (
    <motion.figure
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: (numero - 1) * 0.15, duration: 1 }}
      className={className}
      style={style}
    >
      <Link
        href={`/galeria/${obra.slug}`}
        className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A96E]"
        aria-label={`${obra.titulo} — ver la sala ${obra.sala}`}
      >
        <span
          className="relative block w-full overflow-hidden ring-1 ring-white/10"
          style={{ aspectRatio: `${obra.width} / ${obra.height}` }}
        >
          <Image
            src={obra.src}
            alt={obra.alt}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
            placeholder={obra.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={obra.blurDataURL}
          />
        </span>
        <span className="mt-4 flex items-baseline gap-3">
          <span className="text-xs tabular-nums text-[#C9A96E]">{String(numero).padStart(2, '0')}</span>
          <span>
            <span
              className={`block font-serif italic text-[#EDEAE3] group-hover:text-[#C9A96E] transition-colors ${grande ? 'text-xl leading-6' : 'text-base'}`}
            >
              {obra.titulo}
            </span>
            <span className="block mt-1 text-xs text-white/60">
              Sala {obra.numeroSala} · {obra.sala}
            </span>
          </span>
        </span>
      </Link>
    </motion.figure>
  );
}

export default function OtraMirada() {
  return (
    <section id="fotografia" className="relative bg-[#0B0B0A] text-[#EDEAE3] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-20 sm:py-28 grid gap-y-14 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-x-10 lg:gap-x-16 md:gap-y-12">
        {/* Texto de sala: primero en móvil, arriba a la derecha en escritorio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="md:col-start-2 md:row-start-1"
        >
          <p className="text-xs font-medium tracking-[0.25em] uppercase text-[#C9A96E]">La otra mirada</p>
          <h2 className="mt-4 font-serif text-4xl sm:text-5xl xl:text-6xl font-light leading-tight !text-[#EDEAE3]">
            También miro <br />
            <em>a través de la cámara</em>.
          </h2>
          <p className="mt-6 max-w-md text-base text-white/70 leading-relaxed font-light">
            Retrato y paisaje en Tenerife. La misma atención al detalle con la que construyo una interfaz,
            aplicada a la luz y a las personas.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link
              href="/galeria"
              className="group inline-flex items-center gap-3 whitespace-nowrap text-sm font-medium text-[#C9A96E]"
            >
              <span className="border-b border-[#C9A96E]/40 group-hover:border-[#C9A96E] pb-1 transition-colors">
                Entrar a la galería
              </span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              href="/galeria/sesiones"
              className="whitespace-nowrap text-sm text-white/70 hover:text-[#C9A96E] border-b border-white/20 hover:border-[#C9A96E] pb-1 transition-colors"
            >
              Retrato por encargo
            </Link>
          </div>
          <p className="mt-6 text-xs text-white/60">
            {SALAS.length} salas · {totalObras} obras
          </p>
        </motion.div>

        {/* Protagonista */}
        {protagonista && (
          <Obra
            obra={protagonista}
            numero={1}
            grande
            sizes="(min-width: 1280px) 440px, (min-width: 768px) 36vw, 90vw"
            className="md:col-start-1 md:row-start-1 md:row-span-2"
          />
        )}

        {/* Secundarias: el ancho se reparte según la proporción de cada foto para que midan lo mismo de alto */}
        <div className="flex flex-col sm:flex-row gap-10 sm:gap-6 lg:gap-8 md:col-start-2 md:row-start-2 md:self-end">
          {secundarias.map((obra, i) => (
            <Obra
              key={obra.src}
              obra={obra}
              numero={i + 2}
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 90vw"
              className="min-w-0 sm:basis-0 sm:grow-[var(--r)]"
              style={{ '--r': obra.width / obra.height }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
