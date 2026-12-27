import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { EMAIL, gmailUrl, whatsappUrl } from '../utils/contact';

const opciones = [
  { id: 'web', label: 'Una web', asunto: 'Proyecto web', idea: 'Quiero una web que transmita lo que hacemos y convierta visitas en clientes.' },
  { id: 'app', label: 'Una app móvil', asunto: 'App móvil', idea: 'Tengo una idea de app para iOS y Android y quiero hacerla realidad.' },
  { id: 'ia', label: 'Automatizar con IA', asunto: 'Automatización con IA', idea: 'Paso horas en tareas repetitivas. ¿Podemos automatizarlas con IA?' },
  { id: 'foto', label: 'Fotografía', asunto: 'Sesión de fotografía', idea: 'Necesito fotos que cuenten la historia de mi marca.' },
  { id: 'otro', label: 'Otra cosa', asunto: 'Hablemos', idea: 'Tengo algo en mente y me gustaría contártelo.' },
];

const ERRORES = {
  invalid_name: 'Escribe tu nombre.',
  invalid_email: 'Revisa tu email: lo necesito para responderte.',
  invalid_message: 'Cuéntame un poco más (mínimo 10 caracteres).',
  rate_limited: 'Has enviado varios mensajes seguidos. Prueba en unos minutos o escríbeme por WhatsApp.',
};

const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
};

const campo =
  'flex-1 min-w-0 bg-transparent text-[#1A1A18] placeholder:text-[#B5B0A6] outline-none focus:placeholder:text-[#D5D0C6]';

export default function CTASection() {
  const [sel, setSel] = useState(null);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [trampa, setTrampa] = useState('');
  const [estado, setEstado] = useState('idle'); // idle | sending | sent | error | fallback
  const [aviso, setAviso] = useState('');
  const [copiado, setCopiado] = useState(false);
  const nombreRef = useRef(null);

  const opcion = opciones.find((o) => o.id === sel);
  const asunto = opcion ? opcion.asunto : 'Hablemos';

  const elegir = (id) => {
    const nueva = sel === id ? null : id;
    const anterior = opcion?.idea || '';
    // Solo rellenamos el mensaje si está vacío o sigue siendo la idea de la opción anterior.
    if (!mensaje.trim() || mensaje.trim() === anterior) {
      setMensaje(nueva ? opciones.find((o) => o.id === nueva).idea : '');
    }
    setSel(nueva);
  };

  const textoCompleto = `Hola Sara,\n\n${mensaje.trim()}${nombre ? `\n\n${nombre}` : ''}`;

  const enviar = async (e) => {
    e.preventDefault();
    setEstado('sending');
    setAviso('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nombre, email, topic: asunto, message: mensaje, website: trampa }),
      });
      if (res.ok) {
        setEstado('sent');
        return;
      }
      const { error } = await res.json().catch(() => ({}));
      if (ERRORES[error]) {
        setEstado('error');
        setAviso(ERRORES[error]);
        return;
      }
      setEstado('fallback'); // servicio no configurado o caído
    } catch {
      setEstado('fallback'); // sin conexión
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };

  const enviado = estado === 'sent';

  return (
    <section id="cta" className="overflow-x-clip border-t border-[#DDD8CE] py-20 sm:py-28 px-6 sm:px-10">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '0px 0px -60px 0px' }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
        className="max-w-6xl mx-auto grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center"
      >
        {/* Izquierda: mensaje + selector */}
        <div>
          <motion.p variants={item} className="text-xs font-medium tracking-widest text-[#C4602A] uppercase mb-5">
            Próximo proyecto
          </motion.p>
          <motion.h2
            variants={item}
            className="font-serif text-5xl sm:text-6xl font-light leading-[1.05] mb-6 tracking-tight text-[#1A1A18]"
          >
            ¿Tienes una idea?
            <br />
            <em className="italic text-[#C4602A]">Hagámosla real.</em>
          </motion.h2>
          <motion.p variants={item} className="text-base text-[#6B6860] leading-relaxed mb-10 font-light max-w-md">
            Elige por dónde empezar y te dejo el mensaje medio escrito. Sin formularios largos: solo una conversación.
          </motion.p>

          <motion.div variants={item} className="mb-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A867D] mb-4">¿Qué necesitas?</p>
            <div className="flex flex-wrap gap-2">
              {opciones.map((o) => {
                const activo = sel === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => elegir(o.id)}
                    aria-pressed={activo}
                    className={`text-sm px-4 py-2 border transition-colors duration-200 ${
                      activo
                        ? 'bg-[#1A1A18] border-[#1A1A18] text-[#F8F6F1]'
                        : 'border-[#DDD8CE] text-[#4A4843] hover:border-[#1A1A18]'
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <motion.div variants={item} className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => nombreRef.current?.focus()}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C4602A] text-white text-sm font-medium hover:bg-[#A84E22] transition-all duration-200 hover:-translate-y-0.5"
            >
              Escríbeme
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M2 7h10M7 2l5 5-5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <a
              href={whatsappUrl('Hola Sara, ')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#6B6860] hover:text-[#1A1A18] transition-colors border-b border-[#DDD8CE] hover:border-[#1A1A18] pb-0.5"
            >
              WhatsApp
            </a>
            <a
              href="https://www.linkedin.com/in/sara-abreu-hernandez/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#6B6860] hover:text-[#1A1A18] transition-colors border-b border-[#DDD8CE] hover:border-[#1A1A18] pb-0.5"
            >
              Ver LinkedIn
            </a>
          </motion.div>
        </div>

        {/* Derecha: el mensaje (formulario real) */}
        <motion.div variants={item} className="relative">
          <div aria-hidden className="absolute -inset-4 sm:-inset-6 bg-[#F0E0D6]/50 -rotate-2" />
          <form
            id="contacto-form"
            onSubmit={enviar}
            noValidate
            aria-label="Formulario de contacto"
            className="relative bg-white border border-[#DDD8CE] shadow-[0_30px_60px_-30px_rgba(26,26,24,0.35)]"
          >
            {/* Cabecera tipo ventana */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#DDD8CE] bg-[#F8F6F1]">
              <span className="w-2 h-2 rounded-full bg-[#DDD8CE]" />
              <span className="w-2 h-2 rounded-full bg-[#DDD8CE]" />
              <span className="w-2 h-2 rounded-full bg-[#DDD8CE]" />
              <span className="ml-3 text-[11px] uppercase tracking-[0.2em] text-[#8A867D]">Nuevo mensaje</span>
            </div>

            {enviado ? (
              <div role="status" className="px-6 py-14 text-center">
                <p className="font-serif text-3xl font-light text-[#1A1A18]">Mensaje enviado</p>
                <p className="mt-3 text-sm text-[#6B6860]">
                  Gracias, {nombre.split(' ')[0]}. Te respondo a <span className="text-[#1A1A18]">{email}</span>.
                </p>
              </div>
            ) : (
              <>
                <div className="px-5 sm:px-6 py-4 text-sm space-y-3 border-b border-[#DDD8CE]">
                  <div className="flex items-center gap-3">
                    <span className="w-14 text-[#8A867D] text-xs">Para</span>
                    <span className="inline-flex items-center gap-2 bg-[#F8F6F1] border border-[#DDD8CE] rounded-full pl-1 pr-3 py-0.5">
                      <span className="relative w-6 h-6 rounded-full overflow-hidden">
                        <Image src="/images/galeria/la-artista/sara-bn.webp" alt="" fill sizes="24px" className="object-cover object-top" />
                      </span>
                      <span className="text-[#1A1A18] text-xs">Sara Abreu</span>
                    </span>
                  </div>
                  <label className="flex items-center gap-3">
                    <span className="w-14 text-[#8A867D] text-xs">De</span>
                    <input
                      ref={nombreRef}
                      name="name"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      maxLength={100}
                      required
                      autoComplete="name"
                      placeholder="Tu nombre"
                      aria-label="Tu nombre"
                      className={campo}
                    />
                  </label>
                  <label className="flex items-center gap-3">
                    <span className="w-14 text-[#8A867D] text-xs">Email</span>
                    <input
                      type="email"
                      name="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={200}
                      required
                      autoComplete="email"
                      placeholder="tu@email.com"
                      aria-label="Tu email"
                      className={campo}
                    />
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="w-14 text-[#8A867D] text-xs">Asunto</span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={asunto}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25 }}
                        className="text-[#1A1A18]"
                      >
                        {asunto}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="px-5 sm:px-6 py-5 text-sm leading-relaxed text-[#4A4843]">
                  <p className="!text-[#4A4843]">Hola Sara,</p>
                  <textarea
                    name="message"
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    maxLength={3000}
                    required
                    rows={5}
                    placeholder="Elige una opción o cuéntame directamente tu idea…"
                    aria-label="Tu mensaje"
                    className="mt-3 w-full resize-none bg-transparent text-[#4A4843] placeholder:text-[#B5B0A6] placeholder:italic outline-none"
                  />
                </div>

                {/* Honeypot: invisible para personas; los bots lo rellenan. */}
                <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                  <label>
                    No rellenes este campo
                    <input name="website" tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
                  </label>
                </div>

                {estado === 'error' && (
                  <p role="alert" className="px-5 sm:px-6 pb-4 text-xs text-[#B4441C]">
                    {aviso}
                  </p>
                )}

                {estado === 'fallback' && (
                  <div role="alert" className="mx-5 sm:mx-6 mb-4 p-4 bg-[#F8F6F1] border border-[#DDD8CE] text-xs text-[#4A4843]">
                    <p className="text-[#4A4843]">No he podido enviarlo desde aquí, pero tu mensaje no se pierde. Envíamelo por:</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={whatsappUrl(textoCompleto)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-[#1A1A18] text-white hover:bg-[#C4602A] transition-colors"
                      >
                        WhatsApp
                      </a>
                      <a
                        href={gmailUrl(asunto, textoCompleto)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 border border-[#1A1A18] text-[#1A1A18] hover:border-[#C4602A] hover:text-[#C4602A] transition-colors"
                      >
                        Gmail
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-t border-[#DDD8CE]">
                  <span className="flex items-center gap-2 text-xs text-[#6B6860]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#5B8C5A]" />
                    Disponible para nuevos proyectos
                  </span>
                  <button
                    type="submit"
                    disabled={estado === 'sending'}
                    className="text-xs font-medium text-white bg-[#1A1A18] hover:bg-[#C4602A] disabled:opacity-60 px-4 py-2 transition-colors"
                  >
                    {estado === 'sending' ? 'Enviando…' : 'Enviar'}
                  </button>
                </div>
              </>
            )}
          </form>

          {/* Email visible + copiar */}
          <div className="relative mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-[#8A867D]">O directamente:</span>
            <button
              type="button"
              onClick={copiar}
              className="group inline-flex items-center gap-2 text-[#1A1A18] hover:text-[#C4602A] transition-colors"
              aria-label="Copiar email"
            >
              {EMAIL}
              <span className="text-[11px] uppercase tracking-wider text-[#8A867D] group-hover:text-[#C4602A] border border-[#DDD8CE] group-hover:border-[#C4602A] px-2 py-0.5 transition-colors">
                {copiado ? 'Copiado ✓' : 'Copiar'}
              </span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
