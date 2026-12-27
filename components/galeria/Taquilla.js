import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { SALAS, SESIONES } from '../../data/galeria';

// Foto que acompaña la invitación (por título, debe existir en data/galeria.js)
const foto = SALAS.flatMap((s) => s.fotos).find((f) => f.titulo === 'No tan rápido');

const aparecer = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
};

// Cierre de la galería: invitación a reservar una sesión, con los packs a la vista.
// Es el espejo de la portada: aquí el texto va a la izquierda y la foto a la derecha.
export default function Taquilla({ instagram }) {
  return (
    <section
      className="relative overflow-hidden lg:grid lg:grid-cols-2 lg:min-h-[88vh]"
      aria-labelledby="taquilla-titulo"
    >
      {foto && (
        <div className="relative h-[60vh] lg:h-auto lg:order-2 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_65%,transparent)] lg:[mask-image:linear-gradient(to_left,black_60%,transparent),linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)] lg:[mask-composite:intersect]">
          <Image
            src={foto.src}
            alt={foto.alt}
            fill
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-[50%_35%]"
          />
        </div>
      )}

      <motion.div
        {...aparecer}
        className="relative z-10 -mt-14 lg:mt-0 lg:order-1 flex flex-col justify-center px-6 sm:px-10 pb-24 lg:py-24 w-full max-w-xl lg:ml-auto lg:mr-6 xl:mr-14"
      >
        <h2
          id="taquilla-titulo"
          className="font-serif italic text-4xl sm:text-5xl xl:text-6xl leading-[1.1] !text-[#EDEAE3]"
        >
          ¿Y si la próxima foto es la tuya?
        </h2>
        <p className="mt-6 text-base leading-relaxed text-white/70">{SESIONES.intro}</p>

        <dl className="mt-9 border-t border-white/15">
          {SESIONES.packs.map((p) => (
            <div key={p.fotos} className="flex items-baseline justify-between border-b border-white/15 py-4">
              <dt className="text-base text-white/80">{p.fotos} fotos editadas</dt>
              <dd className="font-serif text-2xl tabular-nums text-[#C9A96E]">{p.precio}</dd>
            </div>
          ))}
        </dl>
        {SESIONES.aMedida && (
          <p className="mt-4 text-sm text-white/65">¿Buscas otra cosa? También hago sesiones a medida.</p>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
          <Link
            href="/galeria/sesiones"
            className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-7 py-3 text-sm font-medium text-[#14110F] hover:bg-[#DBBD84] transition-colors"
          >
            Reservar una sesión <span aria-hidden>→</span>
          </Link>
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-white/75 border-b border-white/25 pb-1 hover:text-[#C9A96E] hover:border-[#C9A96E] transition-colors"
          >
            @sa_draftstudio
          </a>
        </div>
      </motion.div>
    </section>
  );
}
