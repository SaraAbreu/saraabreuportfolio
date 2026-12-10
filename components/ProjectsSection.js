import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import projectsData from '../data/featuredProjects';

const PROCESS_BLOCKS = [
  { key: 'mine', label: 'Mi parte' },
  { key: 'impact', label: 'Qué cambió' },
  { key: 'decision', label: 'La decisión difícil' },
];

const hasProcess = (project) =>
  PROCESS_BLOCKS.some(({ key }) => project.process?.[key]?.trim());

export default function ProjectsSection() {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [openId, setOpenId] = useState(null);
  const panelRef = useRef(null);
  const openProject = projectsData.find((p) => p.id === openId);

  const toggleProcess = (id) => setOpenId((current) => (current === id ? null : id));

  useEffect(() => {
    if (openId) panelRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [openId]);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const scrollBy = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('article');
    const step = card ? card.offsetWidth + 24 : el.clientWidth;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const arrowBtn =
    'w-10 h-10 flex items-center justify-center border border-[#DDD8CE] text-[#1A1A18] hover:border-[#C4602A] hover:text-[#C4602A] disabled:opacity-30 disabled:pointer-events-none transition-colors';

  return (
    <section id="projects" className="border-t border-[#DDD8CE] px-6 sm:px-10 py-14 sm:py-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10"
      >
        <div>
          <p className="text-xs font-medium text-[#C4602A] uppercase tracking-widest mb-3">Trabajo seleccionado</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light tracking-tight text-[#1A1A18]">
            Proyectos web
          </h2>
        </div>
        <div className="flex items-center gap-6">
        <a href="https://github.com/SaraAbreu" target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-[#6B6860] hover:text-[#C4602A] transition-colors border-b border-[#DDD8CE] hover:border-[#C4602A] pb-0.5 uppercase tracking-widest w-fit">
          GitHub →
        </a>
          <div className="hidden sm:flex items-center gap-2">
            <button type="button" onClick={() => scrollBy(-1)} disabled={!canPrev} aria-label="Proyecto anterior" className={arrowBtn}>←</button>
            <button type="button" onClick={() => scrollBy(1)} disabled={!canNext} aria-label="Proyecto siguiente" className={arrowBtn}>→</button>
          </div>
        </div>
      </motion.div>

      <div
        ref={trackRef}
        onScroll={update}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-6 px-6 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {projectsData.map((project, idx) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            className="group relative shrink-0 snap-start w-[85%] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] flex flex-col bg-[#FAF8F4] border border-[#DDD8CE] hover:border-[#C4602A]/50 hover:shadow-[0_18px_40px_-24px_rgba(26,26,24,0.35)] transition-all duration-300"
          >
            {/* Imagen */}
            <div className="aspect-[16/10] overflow-hidden border-b border-[#DDD8CE] bg-[#E8E3D9]">
              <img
                src={project.image}
                alt={`Captura de ${project.title}`}
                loading="lazy"
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>

            {/* Contenido */}
            <div className="flex flex-col flex-1 p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3 text-[11px] font-medium uppercase tracking-wider text-[#6B6860]">
                <span>{project.type}</span>
                <span className="flex items-center gap-1.5 normal-case tracking-normal">
                  <span className={`w-1.5 h-1.5 rounded-full ${project.status === 'Live' ? 'bg-[#5B8C5A]' : 'bg-[#C4602A]'}`} />
                  {project.status === 'Live' ? 'En producción' : project.status}
                </span>
              </div>

              <h3 className="font-serif text-2xl font-light tracking-tight text-[#1A1A18] mb-2">
                {project.title}
              </h3>
              <p className="text-sm text-[#4A4843] leading-relaxed mb-4">{project.pitch}</p>

              <div className="flex flex-wrap gap-1.5 mb-5">
                {project.techs.slice(0, 4).map((tech) => (
                  <span key={tech} className="text-[11px] text-[#6B6860] bg-[#F0EBE2] px-2 py-0.5">
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#DDD8CE] text-xs">
                <span className="text-[#8A867D]">{project.role}</span>
                <div className="flex items-center gap-4">
                  {hasProcess(project) && (
                    <button
                      type="button"
                      onClick={() => toggleProcess(project.id)}
                      aria-expanded={openId === project.id}
                      aria-controls="project-process"
                      className={`relative z-10 transition-colors ${openId === project.id ? 'text-[#C4602A]' : 'text-[#6B6860] hover:text-[#C4602A]'}`}
                    >
                      {openId === project.id ? 'Cerrar −' : 'Cómo lo pensé +'}
                    </button>
                  )}
                  {project.code && (
                    <a href={project.code} target="_blank" rel="noopener noreferrer" className="relative z-10 text-[#6B6860] hover:text-[#C4602A] transition-colors">
                      Código
                    </a>
                  )}
                  {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#1A1A18] group-hover:text-[#C4602A] transition-colors after:absolute after:inset-0"
                    aria-label={`Ver ${project.title}`}
                  >
                    Ver ↗
                  </a>
                  )}
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Cómo lo pensé — panel del proyecto seleccionado */}
      <AnimatePresence mode="wait">
        {openProject && (
          <motion.div
            key={openProject.id}
            ref={panelRef}
            id="project-process"
            role="region"
            aria-label={`Cómo lo pensé: ${openProject.title}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 border border-[#DDD8CE] bg-[#FAF8F4] p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-medium text-[#C4602A] uppercase tracking-widest mb-2">Cómo lo pensé</p>
                <h3 className="font-serif text-3xl font-light tracking-tight text-[#1A1A18]">{openProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Cerrar"
                className="text-xs font-medium uppercase tracking-widest text-[#6B6860] hover:text-[#C4602A] transition-colors"
              >
                Cerrar ×
              </button>
            </div>

            <div className="grid gap-8 md:grid-cols-3 md:gap-10">
              {PROCESS_BLOCKS.filter(({ key }) => openProject.process?.[key]?.trim()).map(({ key, label }, i) => (
                <div key={key} className="border-t border-[#DDD8CE] pt-4">
                  <p className="flex items-baseline gap-2 text-[11px] font-medium uppercase tracking-wider text-[#6B6860] mb-3">
                    <span className="font-serif text-sm text-[#C4602A] normal-case tracking-normal">0{i + 1}</span>
                    {label}
                  </p>
                  <p className="text-sm text-[#4A4843] leading-relaxed">{openProject.process[key]}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
