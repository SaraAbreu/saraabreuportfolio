import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import GaleriaLayout, { GOLD } from '../../components/galeria/GaleriaLayout';
import { SALAS, SESIONES, ARTISTA } from '../../data/galeria';

const buscarFoto = (titulo) => {
  for (const sala of SALAS) {
    const foto = sala.fotos.find((f) => f.titulo === titulo);
    if (foto) return { ...foto, sala: sala.slug };
  }
  return null;
};

const mailto = (asunto) =>
  `mailto:${SESIONES.email}?subject=${encodeURIComponent(asunto)}`;

const whatsapp = (texto) =>
  SESIONES.whatsapp ? `https://wa.me/${SESIONES.whatsapp}?text=${encodeURIComponent(texto)}` : null;

const aparecer = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
};

function Etiqueta({ children }) {
  return (
    <p className="text-[10px] uppercase tracking-[0.4em]" style={{ color: GOLD }}>
      {children}
    </p>
  );
}

export default function Sesiones() {
  const tipos = SESIONES.tipos
    .map((t) => ({ ...t, foto: buscarFoto(t.foto) }))
    .filter((t) => t.foto);
  const { packs, incluye, pasos, zona, modalidad } = SESIONES;

  return (
    <GaleriaLayout
      title="Sesiones"
      description={`Sesiones de retrato ${modalidad ? modalidad.toLowerCase() : ''}${zona ? ` en ${zona}` : ''}. Packs de 5, 10 y 20 fotos editadas.`}
    >
      {/* Cabecera */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 pt-16 sm:pt-24 pb-16">
        <motion.div {...aparecer}>
          <Etiqueta>Sesiones</Etiqueta>
          <h1 className="mt-5 font-serif italic text-5xl sm:text-7xl leading-[1.05] !text-[#EDEAE3]">
            Retrato por encargo
          </h1>
          {(modalidad || zona) && (
            <p className="mt-5 text-[11px] uppercase tracking-[0.3em] text-white/45">
              {[modalidad, zona].filter(Boolean).join(' · ')}
            </p>
          )}
          <span className="block mt-7 w-10 h-px" style={{ background: GOLD }} />
          <p className="mt-7 max-w-xl text-white/60 leading-relaxed">{SESIONES.intro}</p>
        </motion.div>
      </section>

      {/* Estilos */}
      {tipos.length > 0 && (
        <section aria-labelledby="estilos" className="border-t border-white/5">
          <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20">
            <h2 id="estilos" className="sr-only">Estilos de sesión</h2>
            <Etiqueta>Estilos</Etiqueta>
            <div className="mt-10 grid gap-x-6 gap-y-12 grid-cols-2 lg:grid-cols-4">
              {tipos.map((t, i) => (
                <motion.div key={t.id} {...aparecer} transition={{ ...aparecer.transition, delay: i * 0.08 }}>
                  <Link href={`/galeria/${t.foto.sala}`} className="group block" aria-label={`Estilo ${t.titulo}: ver la serie`}>
                    <div className="relative aspect-[3/4] overflow-hidden bg-white/5 ring-1 ring-white/5">
                      <Image
                        src={t.foto.src}
                        alt={t.foto.alt}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover brightness-[0.9] group-hover:brightness-100 group-hover:scale-[1.03] transition duration-700"
                        placeholder={t.foto.blurDataURL ? 'blur' : 'empty'}
                        blurDataURL={t.foto.blurDataURL}
                      />
                    </div>
                    <p className="mt-4 font-serif italic text-xl text-[#EDEAE3] group-hover:text-[#C9A96E] transition-colors">
                      {t.titulo}
                    </p>
                    {t.texto && <p className="mt-2 text-sm text-white/50 leading-relaxed">{t.texto}</p>}
                    <p className="mt-2 text-[10px] uppercase tracking-[0.25em] text-white/35">Ver la serie →</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Packs */}
      <section aria-labelledby="packs" className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20">
          <Etiqueta>Packs</Etiqueta>
          <h2 id="packs" className="mt-4 font-serif italic text-3xl sm:text-4xl !text-[#EDEAE3]">
            Fotos editadas
          </h2>

          <ul className="mt-12 grid gap-px bg-white/10 border border-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {packs.map((p) => (
              <li key={p.fotos} className="bg-[#0B0B0A] p-7 sm:p-8 flex flex-col">
                <p className="font-serif text-6xl font-light text-[#EDEAE3] leading-none">{p.fotos}</p>
                <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-white/45">fotos editadas</p>
                <p className="mt-8 font-serif text-3xl" style={{ color: GOLD }}>{p.precio}</p>
                <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.25em]">
                  <a
                    href={mailto(`Reserva · Pack de ${p.fotos} fotos`)}
                    className="text-white/60 hover:text-[#C9A96E] transition-colors"
                    aria-label={`Reservar el pack de ${p.fotos} fotos por email`}
                  >
                    Email →
                  </a>
                  {whatsapp('') && (
                    <a
                      href={whatsapp(`Hola Sara, me interesa el pack de ${p.fotos} fotos.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-[#C9A96E] transition-colors"
                      aria-label={`Reservar el pack de ${p.fotos} fotos por WhatsApp`}
                    >
                      WhatsApp →
                    </a>
                  )}
                </div>
              </li>
            ))}
            {SESIONES.aMedida && (
              <li className="bg-[#0B0B0A] p-7 sm:p-8 flex flex-col">
                <p className="font-serif italic text-4xl font-light text-[#EDEAE3] leading-none">A medida</p>
                <p className="mt-8 text-sm text-white/55">Pídeme presupuesto</p>
                <div className="mt-auto pt-5 border-t border-white/10 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.25em]">
                  <a href={mailto('Sesión a medida')} className="text-white/60 hover:text-[#C9A96E] transition-colors">
                    Email →
                  </a>
                  {whatsapp('') && (
                    <a
                      href={whatsapp('Hola Sara, me interesa una sesión a medida.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-[#C9A96E] transition-colors"
                    >
                      WhatsApp →
                    </a>
                  )}
                </div>
              </li>
            )}
          </ul>

          {incluye.length > 0 && (
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 text-sm text-white/60">
              {incluye.map((linea) => (
                <li key={linea} className="flex gap-3">
                  <span aria-hidden style={{ color: GOLD }}>—</span>
                  {linea}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Cómo funciona */}
      {pasos.length > 0 && (
        <section aria-labelledby="pasos" className="border-t border-white/5">
          <div className="max-w-6xl mx-auto px-6 sm:px-10 py-16 sm:py-20">
            <Etiqueta>Cómo funciona</Etiqueta>
            <h2 id="pasos" className="sr-only">Cómo funciona</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {pasos.map((paso, i) => (
                <li key={paso.titulo} className="border-t border-white/10 pt-5">
                  <span className="font-serif text-sm" style={{ color: GOLD }}>0{i + 1}</span>
                  <p className="mt-2 font-serif italic text-2xl text-[#EDEAE3]">{paso.titulo}</p>
                  {paso.texto && <p className="mt-3 text-sm text-white/55 leading-relaxed">{paso.texto}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Cierre */}
      <section className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-20 sm:py-24 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-10">
          <div>
            <Etiqueta>Reserva</Etiqueta>
            <p className="mt-4 font-serif italic text-3xl sm:text-4xl !text-[#EDEAE3] max-w-lg leading-tight">
              ¿Te imaginas colgado en esta pared?
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] uppercase tracking-[0.25em]">
            {whatsapp('') && (
              <a
                href={whatsapp('Hola Sara, me gustaría reservar una sesión de fotos.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 border border-[#C9A96E] bg-[#C9A96E] text-black hover:bg-transparent hover:text-[#C9A96E] transition-colors"
              >
                Escríbeme por WhatsApp
              </a>
            )}
            <a
              href={mailto('Reserva de sesión de fotos')}
              className="px-6 py-3.5 border border-[#C9A96E] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-black transition-colors"
            >
              Reservar por email
            </a>
            <a
              href={ARTISTA.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 border border-white/15 text-white/70 hover:text-white hover:border-white/40 transition-colors normal-case tracking-normal text-xs"
            >
              @sa_draftstudio
            </a>
          </div>
        </div>
      </section>
    </GaleriaLayout>
  );
}
