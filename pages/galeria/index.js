import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import GaleriaLayout from '../../components/galeria/GaleriaLayout';
import Abanico from '../../components/galeria/Abanico';
import Series from '../../components/galeria/Series';
import Taquilla from '../../components/galeria/Taquilla';
import { SALAS, ARTISTA, ENTRADA, FRASE } from '../../data/galeria';

const EASE = [0.16, 1, 0.3, 1];

// Nombre de la serie (o de la sala, si no tiene series) a la que pertenece una foto.
const serieDe = (sala, foto) =>
  sala.categorias?.find((c) => c.id === foto.categoria)?.titulo || sala.titulo;

const obras = ENTRADA.abanico
  .map(({ titulo, encuadre }) => {
    for (const sala of SALAS) {
      const foto = sala.fotos.find((f) => f.titulo === titulo);
      if (foto) return { foto, encuadre, serie: serieDe(sala, foto) };
    }
    return null;
  })
  .filter(Boolean)
  .map((o, indice) => ({ ...o, indice }));

const salasOrdenadas = [...SALAS].sort(
  (a, b) => (b.slug === ENTRADA.primera) - (a.slug === ENTRADA.primera)
);

const series = salasOrdenadas.flatMap((sala) =>
  sala.categorias?.length
    ? sala.categorias.map((c) => {
        const fotos = sala.fotos.filter((f) => f.categoria === c.id);
        return {
          href: `/galeria/${sala.slug}${sala.categorias.length > 1 ? `#${c.id}` : ''}`,
          titulo: c.titulo,
          texto: c.texto.split(/(?<=\.)\s/)[0], // primera frase; el texto entero está en la sala
          cuantas: fotos.length,
          foto: fotos[0]
        };
      })
    : [
        {
          href: `/galeria/${sala.slug}`,
          titulo: sala.titulo,
          texto: sala.intro,
          cuantas: sala.fotos.length,
          foto: sala.fotos.find((f) => f.src === sala.portada) || sala.fotos[0]
        }
      ]
).filter((s) => s.cuantas > 0);

const { retrato } = ENTRADA;

export default function GaleriaEntrada() {
  return (
    <GaleriaLayout>
      {/* Sara a un lado, su logo al otro */}
      <section className="relative -mt-24 lg:min-h-screen lg:grid lg:grid-cols-2 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
          className="relative mt-[68px] h-[72vh] lg:h-auto [mask-image:linear-gradient(to_bottom,black_62%,transparent)] lg:[mask-image:linear-gradient(to_right,black_72%,transparent),linear-gradient(to_bottom,black_82%,transparent)] lg:[mask-composite:intersect]"
        >
          <Image
            src={retrato.src}
            alt={retrato.alt}
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-[50%_62%]"
          />
        </motion.div>

        <div className="relative z-10 -mt-24 lg:mt-0 flex flex-col items-center justify-center text-center px-6 sm:px-10 pb-20 lg:pt-28 lg:pb-16">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 hidden lg:block bg-[radial-gradient(circle_at_50%_38%,rgba(201,169,110,0.16),transparent_60%)]"
          />
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.4, ease: EASE }}
          >
            <Image
              src="/images/galeria/logo-estudio.webp"
              alt="Sara Abreu · Estudio de fotografía"
              width={553}
              height={484}
              priority
              className="w-[220px] sm:w-[260px] xl:w-[320px] h-auto mx-auto"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.6, ease: EASE }}
          >
            <h1 className="mt-10 max-w-lg mx-auto font-serif italic text-3xl sm:text-4xl xl:text-5xl leading-tight !text-[#EDEAE3]">
              {FRASE}
            </h1>
            <p className="mt-5 text-base text-white/70">Retrato y paisaje en Tenerife</p>
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
              <a
                href="#obras"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9A96E] px-7 py-3 text-sm font-medium text-[#14110F] hover:bg-[#DBBD84] transition-colors"
              >
                Ver las fotos <span aria-hidden>↓</span>
              </a>
              <Link
                href="/galeria/la-artista"
                className="text-sm text-white/75 border-b border-white/25 pb-1 hover:text-[#C9A96E] hover:border-[#C9A96E] transition-colors"
              >
                Conóceme
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Abanico */}
      <section id="obras" className="relative overflow-hidden scroll-mt-16 pt-12 sm:pt-14 pb-24">
        <div className="px-6 text-center">
          <h2 className="font-serif text-4xl sm:text-5xl !text-[#EDEAE3]">Mi mirada</h2>
          <p className="mt-4 text-base text-white/65">Arrastra para pasar las fotos. Pulsa la del centro para verla entera.</p>
        </div>
        <div className="mt-6 sm:mt-8">
          <Abanico obras={obras} />
        </div>
      </section>

      {/* Series */}
      <section className="max-w-7xl mx-auto px-6 sm:px-10 pt-8 pb-28">
        <Series series={series} />
      </section>

      <Taquilla instagram={ARTISTA.instagram} />
    </GaleriaLayout>
  );
}
