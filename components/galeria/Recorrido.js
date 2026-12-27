import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Inmersion from './Inmersion';

const EASE = [0.16, 1, 0.3, 1];
const PASO = 0.7; // cuánto scroll ocupa cada foto (en alturas de pantalla)
const SIZES = '(min-width: 1024px) 56vw, 92vw';

const dos = (n) => String(n).padStart(2, '0');

// Recorrido editorial de una sala: una foto por pantalla con el título montado sobre ella.
// Se avanza con el scroll, las flechas, el teclado o deslizando; al pulsar la foto se ve entera.
export default function Recorrido({ sala, alas, siguiente }) {
  const obras = alas.flatMap((a) => a.obras);
  const seccion = useRef(null);
  const marco = useRef(null);
  const deslizando = useRef(false);
  const [i, setI] = useState(0);
  const [abierta, setAbierta] = useState(null); // { inicio, origen }
  const quieto = useReducedMotion();

  const obra = obras[i];
  const { foto } = obra;
  const ala = alas.find((a) => a.obras.includes(obra));
  const enSerie = ala.obras.indexOf(obra);

  // La foto actual sale de la posición del scroll.
  useEffect(() => {
    const alMover = () => {
      const top = seccion.current?.getBoundingClientRect().top ?? 0;
      const n = Math.round(-top / (window.innerHeight * PASO));
      setI(Math.max(0, Math.min(obras.length - 1, n)));
    };
    alMover();
    window.addEventListener('scroll', alMover, { passive: true });
    window.addEventListener('resize', alMover);
    return () => {
      window.removeEventListener('scroll', alMover);
      window.removeEventListener('resize', alMover);
    };
  }, [obras.length]);

  const ir = useCallback(
    (n) => {
      if (!seccion.current) return;
      const destino = Math.max(0, Math.min(obras.length - 1, n));
      const top = seccion.current.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + destino * window.innerHeight * PASO, behavior: 'instant' });
    },
    [obras.length]
  );

  // Enlace directo a una serie: /galeria/retratos#bosque
  useEffect(() => {
    const irAlHash = () => {
      const destino = alas.find((a) => `#${a.id}` === window.location.hash);
      if (destino) ir(destino.obras[0].indice);
    };
    const espera = setTimeout(irAlHash, 60);
    window.addEventListener('hashchange', irAlHash);
    return () => {
      clearTimeout(espera);
      window.removeEventListener('hashchange', irAlHash);
    };
  }, [alas, ir]);

  useEffect(() => {
    if (abierta) return undefined;
    const alTeclear = (e) => {
      if (e.key === 'ArrowRight') ir(i + 1);
      else if (e.key === 'ArrowLeft') ir(i - 1);
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierta, i, ir]);

  // En móvil las series no caben todas: la activa siempre queda a la vista.
  const lista = useRef(null);
  useEffect(() => {
    const el = lista.current?.querySelector('[aria-current]');
    if (el) lista.current.scrollLeft = el.offsetLeft - 24;
  }, [ala.id]);

  const getRect = useCallback(() => marco.current?.getBoundingClientRect(), []);
  const abrir = () => {
    if (!deslizando.current) setAbierta({ inicio: i, origen: getRect() });
  };

  const ratio = foto.width / foto.height;

  return (
    <>
      <section
        ref={seccion}
        className="relative -mt-24"
        style={{ height: `${100 + (obras.length - 1) * PASO * 100}vh` }}
        aria-label={`Sala ${sala.numero}: ${sala.titulo}`}
      >
        <h1 className="sr-only">{sala.titulo}</h1>

        <motion.div
          className="sticky top-0 h-screen supports-[height:100svh]:h-[100svh] overflow-hidden touch-pan-y"
          onPanStart={() => (deslizando.current = true)}
          onPanEnd={(_, info) => {
            const { x, y } = info.offset;
            if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) ir(i + (x < 0 ? 1 : -1));
            setTimeout(() => (deslizando.current = false), 50);
          }}
        >
          {/* El color de la foto tiñe la sala */}
          <AnimatePresence initial={false}>
            <motion.div
              key={foto.src}
              aria-hidden
              className="absolute -inset-20 bg-cover bg-center blur-3xl"
              style={{
                backgroundImage: foto.blurDataURL ? `url("${foto.blurDataURL}")` : undefined
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: quieto ? 0 : 1.1 }}
            />
          </AnimatePresence>
          <div aria-hidden className="absolute inset-0 bg-[#0B0B0A]/45" />

          {/* Líneas de maqueta */}
          <div aria-hidden className="absolute inset-0 hidden lg:block">
            {['9vw', '36vw', '64vw', '92vw'].map((x) => (
              <span
                key={x}
                className="absolute inset-y-0 w-px bg-white/[0.07]"
                style={{ left: x }}
              />
            ))}
          </div>

          {/* Series de la sala */}
          <nav
            aria-label="Series de la sala"
            className="absolute z-20 top-[84px] inset-x-0 px-6 lg:top-[112px] lg:left-[9vw] lg:right-auto lg:pl-6"
          >
            <p className="hidden lg:block text-sm text-white/60">{sala.titulo}</p>
            <ul
              ref={lista}
              className="relative flex lg:flex-col gap-x-6 gap-y-1.5 lg:mt-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {alas.map((a) => (
                <li key={a.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => ir(a.obras[0].indice)}
                    aria-current={a === ala ? 'true' : undefined}
                    className={`font-serif italic text-lg transition-colors focus:outline-none focus-visible:underline ${
                      a === ala ? 'text-[#C9A96E]' : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {a.titulo}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Marcas: una por foto de la serie */}
          <ul className="absolute z-20 left-6 top-1/2 -translate-y-1/2 hidden lg:block">
            {ala.obras.map((o, n) => (
              <li key={o.foto.src}>
                <button
                  type="button"
                  onClick={() => ir(o.indice)}
                  aria-label={`Ver ${o.foto.titulo}`}
                  aria-current={n === enSerie ? 'true' : undefined}
                  className="group flex items-center h-6 w-12 focus:outline-none"
                >
                  <span
                    className={`block h-0.5 transition-all duration-500 group-focus-visible:bg-white ${
                      n === enSerie
                        ? 'w-10 bg-[#C9A96E]'
                        : 'w-3 bg-white/30 group-hover:w-6 group-hover:bg-white/70'
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>

          {/* Foto y título */}
          <div className="absolute inset-x-0 top-[128px] bottom-[250px] lg:top-[70px] lg:bottom-0 lg:left-[36vw] lg:right-[8vw] flex items-center justify-center">
            {/* Sin animación de salida: al pasar rápido, siempre manda la foto actual */}
            <div
              key={foto.src}
              className="relative w-[min(88vw,calc((100svh-400px)*var(--r)))] lg:w-[min(100%,calc(80svh*var(--r)))]"
              style={{ '--r': ratio }}
            >
              <motion.button
                ref={marco}
                type="button"
                onClick={abrir}
                aria-label={`Ver ${foto.titulo} a pantalla completa`}
                className="group relative block w-full overflow-hidden cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
                style={{ aspectRatio: ratio, visibility: abierta ? 'hidden' : 'visible' }}
                initial={quieto ? false : { clipPath: 'inset(0% 0% 100% 0%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <motion.span
                  className="absolute inset-0"
                  initial={quieto ? false : { scale: 1.12 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.4, ease: EASE }}
                >
                  <Image
                    src={foto.src}
                    alt={foto.alt}
                    fill
                    priority={i === 0}
                    sizes={SIZES}
                    draggable={false}
                    className="object-cover"
                  />
                </motion.span>
                {/* Sombra solo donde pisa el título */}
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgba(11,11,10,0.6),transparent_35%)] lg:bg-[linear-gradient(to_right,rgba(11,11,10,0.6),transparent_45%)]"
                />
              </motion.button>

              <div
                className={`pointer-events-none absolute left-3 -bottom-10 w-max max-w-[72vw] pb-3 lg:left-auto lg:right-[68%] lg:max-w-[46vw] lg:pb-8 lg:text-right overflow-hidden ${
                  ratio < 1 ? 'lg:bottom-[22%]' : 'lg:bottom-[10%]'
                }`}
              >
                <motion.h2
                  className="font-serif !text-[#F4F0E8] text-5xl sm:text-6xl lg:text-[clamp(4rem,7.6vw,8.5rem)] leading-[0.98] tracking-[-0.02em] [text-shadow:0_2px_30px_rgba(11,11,10,0.45)]"
                  initial={quieto ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
                >
                  {foto.titulo}
                </motion.h2>
              </div>
            </div>
          </div>

          {/* Texto de la serie */}
          <div className="absolute z-20 left-6 right-36 bottom-8 lg:left-[9vw] lg:right-auto lg:bottom-12 lg:pl-6 lg:w-[25vw] lg:max-w-[340px]">
            {ala.lugar && (
              <p className="mb-2 text-sm text-[#C9A96E]">
                {[ala.lugar, ala.anio].filter(Boolean).join(' · ')}
              </p>
            )}
            <p className="text-sm leading-relaxed text-white/70">{ala.texto || sala.intro}</p>
            {ala.creditos && <p className="mt-2 text-sm text-white/55">{ala.creditos}</p>}
          </div>

          {/* Contador y flechas */}
          <div className="absolute z-20 right-6 bottom-8 lg:right-[1.6vw] lg:bottom-12 flex flex-col items-end lg:items-center lg:w-[5vw] lg:min-w-[60px]">
            <p aria-live="polite" className="text-white/60 text-sm tabular-nums">
              <span className="sr-only">{foto.titulo}, foto </span>
              <span className="font-serif text-4xl lg:text-5xl text-[#F4F0E8]">
                {dos(enSerie + 1)}
              </span>
              <span className="ml-1 lg:ml-0 lg:block lg:text-center">
                <span className="sr-only">de </span>
                <span aria-hidden>/ </span>
                {dos(ala.obras.length)}
              </span>
            </p>
            <div className="mt-3 flex lg:flex-col gap-2">
              <Flecha onClick={() => ir(i - 1)} disabled={i === 0} etiqueta="Foto anterior">
                ↑
              </Flecha>
              <Flecha
                onClick={() => ir(i + 1)}
                disabled={i === obras.length - 1}
                etiqueta="Foto siguiente"
              >
                ↓
              </Flecha>
            </div>
          </div>

          {/* Las vecinas se cargan antes de que hagan falta */}
          <div
            aria-hidden
            className="absolute w-px h-px overflow-hidden opacity-0 pointer-events-none"
          >
            {[obras[i + 1], obras[i - 1]].filter(Boolean).map((o) => (
              <Image key={o.foto.src} src={o.foto.src} alt="" fill sizes={SIZES} loading="eager" />
            ))}
          </div>
        </motion.div>
      </section>

      {/* Salida */}
      <section className="relative z-10 border-t border-white/10 bg-[#0B0B0A] px-6 lg:px-[9vw] py-24 lg:py-32 flex flex-col sm:flex-row sm:items-end justify-between gap-10">
        <Link href={siguiente.href} className="group lg:pl-6">
          <span className="block text-base text-white/60">Sigue por aquí</span>
          <span className="block mt-2 font-serif text-5xl sm:text-7xl tracking-[-0.02em] text-[#F4F0E8] group-hover:text-[#C9A96E] transition-colors">
            {siguiente.titulo} <span aria-hidden>→</span>
          </span>
        </Link>
        <Link
          href="/galeria"
          className="self-start sm:self-auto text-sm text-white/75 border-b border-white/25 pb-1 hover:text-[#C9A96E] hover:border-[#C9A96E] transition-colors"
        >
          Volver a la galería
        </Link>
      </section>

      {abierta && (
        <Inmersion
          obras={obras}
          inicio={abierta.inicio}
          origen={abierta.origen}
          getRect={getRect}
          onIndex={ir}
          onClose={() => setAbierta(null)}
        />
      )}
    </>
  );
}

function Flecha({ etiqueta, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      className="w-11 h-11 rounded-full border border-[#C9A96E]/50 text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#0B0B0A] disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
      {...props}
    >
      {children}
    </button>
  );
}
