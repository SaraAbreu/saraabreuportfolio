import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// Lista de series. En escritorio, la foto de la izquierda cambia con la serie señalada;
// en móvil cada serie lleva su miniatura.
export default function Series({ series }) {
  const [activa, setActiva] = useState(0);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:items-center">
      <div className="relative hidden lg:block aspect-[4/5] overflow-hidden rounded-xl bg-[#1A1815]">
        {series.map((s, i) => (
          <Image
            key={s.href}
            src={s.foto.src}
            alt={i === activa ? s.foto.alt : ''}
            fill
            sizes="(min-width: 1024px) 480px, 1px"
            className={`object-cover transition-opacity duration-700 ${i === activa ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>

      <div>
        <h2 className="font-serif text-4xl sm:text-5xl !text-[#EDEAE3]">Las series</h2>
        <ul className="mt-8 border-t border-white/15">
          {series.map((s, i) => (
            <li key={s.href} className="border-b border-white/15">
              <Link
                href={s.href}
                onMouseEnter={() => setActiva(i)}
                onFocus={() => setActiva(i)}
                className="group flex items-center gap-5 py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
              >
                <span className="relative lg:hidden shrink-0 w-16 h-20 overflow-hidden rounded-md bg-[#1A1815]">
                  <Image src={s.foto.src} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span className="flex-1 min-w-0">
                  <span
                    className={`block font-serif italic text-2xl transition-colors group-hover:text-[#C9A96E] ${
                      i === activa ? 'text-[#EDEAE3] lg:text-[#C9A96E]' : 'text-[#EDEAE3]'
                    }`}
                  >
                    {s.titulo}
                  </span>
                  <span className="block mt-1 text-sm leading-relaxed text-white/65 max-w-[52ch]">{s.texto}</span>
                </span>
                <span className="shrink-0 flex items-center gap-3 text-sm text-white/65 group-hover:text-[#C9A96E] transition-colors">
                  <span className="hidden sm:inline whitespace-nowrap">{s.cuantas} fotos</span>
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
