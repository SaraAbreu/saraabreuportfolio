import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import Inmersion from './Inmersion';

const VISIBLES = 3; // cartas a cada lado de la central

// Fotos en abanico: se pasan arrastrando, con las flechas o pulsando una carta.
// La central se abre a pantalla completa (sin recorte).
export default function Abanico({ obras }) {
  const [activa, setActiva] = useState(Math.floor(obras.length / 2));
  const [abierta, setAbierta] = useState(null); // { inicio, origen }
  const cartas = useRef([]);
  const arrastrando = useRef(false);
  const quieto = useReducedMotion();

  const ir = useCallback(
    (i) => setActiva(Math.max(0, Math.min(obras.length - 1, i))),
    [obras.length]
  );
  const getRect = useCallback((i) => cartas.current[i]?.getBoundingClientRect(), []);

  const pulsar = (i) => {
    if (arrastrando.current) return;
    if (i === activa) setAbierta({ inicio: i, origen: getRect(i) });
    else ir(i);
  };

  const alSoltar = (_, info) => {
    const empuje = info.offset.x + info.velocity.x * 0.15;
    const pasos = Math.min(3, Math.round(Math.abs(empuje) / 140));
    if (pasos) ir(activa - Math.sign(empuje) * pasos);
    // El clic llega justo después de soltar: lo ignoramos para no abrir la foto sin querer.
    setTimeout(() => (arrastrando.current = false), 50);
  };

  const alTeclear = (e) => {
    if (abierta) return;
    if (e.key === 'ArrowRight') ir(activa + 1);
    else if (e.key === 'ArrowLeft') ir(activa - 1);
    else return;
    e.preventDefault();
  };

  const actual = obras[activa];

  return (
    <div role="group" aria-roledescription="carrusel" aria-label="Selección de fotografías" onKeyDown={alTeclear}>
      <motion.div
        className="relative h-[min(98vw,500px)] cursor-grab active:cursor-grabbing select-none touch-pan-y"
        onPanStart={() => (arrastrando.current = true)}
        onPanEnd={alSoltar}
      >
        {obras.map((obra, i) => {
          const d = i - activa;
          const lejos = Math.abs(d);
          const visible = lejos <= VISIBLES;
          return (
            <motion.button
              key={obra.foto.src}
              ref={(el) => (cartas.current[i] = el)}
              type="button"
              onClick={() => pulsar(i)}
              tabIndex={visible ? 0 : -1}
              aria-hidden={!visible}
              aria-label={d === 0 ? `Abrir ${obra.foto.titulo} a pantalla completa` : `Ver ${obra.foto.titulo}`}
              initial={false}
              animate={{
                x: `${d * 60}%`,
                y: lejos * lejos * 7,
                rotate: d * 5,
                scale: 1 - lejos * 0.07,
                opacity: visible ? 1 : 0
              }}
              whileHover={d === 0 ? { y: -8 } : { y: lejos * lejos * 7 - 16 }}
              transition={quieto ? { duration: 0 } : { type: 'spring', stiffness: 210, damping: 27 }}
              style={{
                zIndex: 20 - lejos,
                pointerEvents: visible ? 'auto' : 'none',
                visibility: abierta && d === 0 ? 'hidden' : 'visible'
              }}
              className="absolute left-0 right-0 mx-auto top-5 w-[min(60vw,310px)] aspect-[3/4] overflow-hidden rounded-xl bg-[#1A1815] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
            >
              <Image
                src={obra.foto.src}
                alt={obra.foto.alt}
                fill
                sizes="(min-width: 640px) 420px, 80vw"
                draggable={false}
                className="object-cover"
                style={{ objectPosition: obra.encuadre || '50% 50%' }}
                placeholder={obra.foto.blurDataURL ? 'blur' : 'empty'}
                blurDataURL={obra.foto.blurDataURL}
              />
              {/* Las de los lados quedan en penumbra */}
              <span
                aria-hidden
                className="absolute inset-0 bg-[#0B0B0A] transition-opacity duration-500"
                style={{ opacity: Math.min(0.6, lejos * 0.2) }}
              />
            </motion.button>
          );
        })}
      </motion.div>

      <div className="relative z-30 mt-4 sm:mt-0 flex items-center justify-center gap-5 sm:gap-8 px-6">
        <Flecha onClick={() => ir(activa - 1)} disabled={activa === 0} etiqueta="Foto anterior">←</Flecha>
        <div aria-live="polite" className="w-[210px] sm:w-[300px] text-center">
          <p className="font-serif italic text-xl sm:text-2xl text-[#EDEAE3]">{actual.foto.titulo}</p>
          <p className="mt-1 text-sm text-white/60">
            {actual.serie} · {activa + 1} de {obras.length}
          </p>
        </div>
        <Flecha onClick={() => ir(activa + 1)} disabled={activa === obras.length - 1} etiqueta="Foto siguiente">→</Flecha>
      </div>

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
    </div>
  );
}

function Flecha({ etiqueta, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      className="shrink-0 w-11 h-11 rounded-full border border-[#C9A96E]/50 text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#0B0B0A] disabled:opacity-30 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
      {...props}
    >
      {children}
    </button>
  );
}
