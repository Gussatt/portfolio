'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TALK_TOPICS, getTalkOutput } from '@/utils/terminalPersonality';

const CATEGORY_LABELS = {
  about: { pt: 'SOBRE', en: 'ABOUT' },
  experience: { pt: 'EXPERIÊNCIA', en: 'EXPERIENCE' },
  projects: { pt: 'PROJETO', en: 'PROJECT' },
  education: { pt: 'FORMAÇÃO', en: 'EDUCATION' }
};

const PROJECT_ACCENTS = [
  'bg-dracula-cyan',
  'bg-dracula-purple',
  'bg-dracula-green'
];

function useSaoPauloTime() {
  const [time, setTime] = useState(null);

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'America/Sao_Paulo',
          hour: '2-digit',
          minute: '2-digit'
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime(null);
      }
    };

    const t = setTimeout(update, 0);
    const id = setInterval(update, 30000);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, []);

  return time;
}

function matchesTech(item, filter) {
  if (!filter) return true;
  const target = filter.toLowerCase();
  return Array.isArray(item.tech) && item.tech.some((t) => String(t).toLowerCase() === target);
}

export default function FileViewer({
  item,
  lang = 'pt',
  prevItem,
  nextItem,
  onSelect,
  onRunCommand,
  allFiles = [],
  onGoHome,
  activeTechFilter = null,
  onSelectTechFilter
}) {
  const [timelineTab, setTimelineTab] = useState('all');
  const [talkCursor, setTalkCursor] = useState(0);
  const spTime = useSaoPauloTime();

  if (!item) {
    return (
      <section
        aria-label={lang === 'pt' ? 'Estado vazio do terminal' : 'Empty terminal workspace'}
        className="py-6 font-mono text-sm"
      >
        <p className="text-dracula-comment mb-3">
          {lang === 'pt' ? '~ (nenhum arquivo aberto)' : '~ (buffer cleared)'}
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {['cat about.md', 'doom', 'incident', 'help'].map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => onRunCommand?.(cmd)}
              className="text-dracula-cyan hover:underline underline-offset-4 cursor-pointer"
            >
              $ {cmd}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const learnings = Array.isArray(item.learnings) ? item.learnings : [];
  const tech = Array.isArray(item.tech) ? item.tech : [];
  const isHome = item.name === 'about.md';

  if (isHome) {
    const allProjects = allFiles.filter((f) => f.category === 'projects');
    const projects = allProjects.filter((f) => matchesTech(f, activeTechFilter));

    const allPathItems = allFiles.filter(
      (f) => f.category === 'experience' || f.category === 'education'
    );
    const pathItems = allPathItems.filter((f) => {
      if (timelineTab !== 'all' && f.category !== timelineTab) return false;
      return matchesTech(f, activeTechFilter);
    });

    const currentTopic = TALK_TOPICS[talkCursor % TALK_TOPICS.length];
    const talkTake = getTalkOutput(currentTopic, lang, talkCursor).output.split('\n')[0];

    const timelineTabs = [
      { id: 'all', pt: 'Todos', en: 'All' },
      { id: 'experience', pt: 'Experiência', en: 'Experience' },
      { id: 'education', pt: 'Formação', en: 'Education' }
    ];

    return (
      <motion.article
        key="home-about"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.16 }}
        className="space-y-12"
      >
        {/* Masthead */}
        <header>
          <p className="text-[11px] font-mono uppercase tracking-widest text-dracula-comment mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>SÃO PAULO, BR</span>
            {spTime && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-dracula-cyan tabular-nums">{spTime} BRT</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'pt' ? 'SUPPORT ENGINEER @ BRAZE' : 'TECHNICAL SUPPORT ENGINEER @ BRAZE'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'pt' ? 'IA @ UNIVESP' : 'UNIVESP AI'}</span>
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.06] text-dracula-fg mb-5 break-words">
            {item.title}
          </h1>

          <p className="font-sans text-base sm:text-[17px] leading-relaxed text-dracula-fg/85 max-w-[62ch] mb-7 whitespace-pre-wrap break-words">
            {item.content}
          </p>

          {(learnings.length > 0 || tech.length > 0) && (
            <div className="border-t border-dracula-selection/60 pt-5 flex flex-col gap-4">
              {learnings.length > 0 && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm font-sans text-dracula-fg/80 max-w-[64ch]">
                  {learnings.map((learning, idx) => (
                    <li key={learning} className="flex items-baseline gap-2.5">
                      <span className="text-[11px] font-mono text-dracula-pink tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="break-words">{learning}</span>
                    </li>
                  ))}
                </ul>
              )}

              {tech.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tech.map((tag) => {
                    const isSelected = activeTechFilter?.toLowerCase() === tag.toLowerCase();
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onSelectTechFilter?.(tag)}
                        aria-pressed={isSelected}
                        className={`text-xs font-mono px-2.5 py-0.5 rounded-sm cursor-pointer transition-colors border ${
                          isSelected
                            ? 'border-dracula-pink bg-dracula-selection/60 text-dracula-fg'
                            : 'border-transparent bg-dracula-surface text-dracula-purple hover:border-dracula-purple/60'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Active Tech Filter Banner */}
        {activeTechFilter && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border border-dracula-pink/60 bg-dracula-surface/50 font-mono text-xs"
          >
            <span>
              <span className="text-dracula-comment mr-2">
                {lang === 'pt' ? 'filtro:' : 'filter:'}
              </span>
              <span className="text-dracula-pink font-medium">{activeTechFilter}</span>
              <span className="text-dracula-comment ml-2">
                ({projects.length + pathItems.length}{' '}
                {lang === 'pt' ? 'itens' : 'matches'})
              </span>
            </span>
            <button
              type="button"
              onClick={() => onSelectTechFilter?.(null)}
              className="text-dracula-cyan hover:underline underline-offset-4 cursor-pointer"
            >
              {lang === 'pt' ? 'limpar filtro ×' : 'clear filter ×'}
            </button>
          </div>
        )}

        {/* 01 / Selected Projects — 3-Column Showcase Grid */}
        {allProjects.length > 0 && (
          <section aria-label={lang === 'pt' ? 'Projetos em destaque' : 'Selected projects'}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment">
                <span className="text-dracula-green mr-1.5" aria-hidden="true">01 /</span>
                {lang === 'pt' ? 'Projetos em Destaque' : 'Selected Projects'}
              </h2>
              <span className="font-mono text-[11px] text-dracula-comment tabular-nums">
                {projects.length}
              </span>
            </div>

            {projects.length === 0 ? (
              <p className="py-4 border-t border-b border-dracula-selection/50 font-mono text-xs text-dracula-comment">
                {lang === 'pt'
                  ? `Nenhum projeto usa "${activeTechFilter}".`
                  : `No projects tagged with "${activeTechFilter}".`}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {projects.map((proj, idx) => (
                  <div
                    key={proj.name}
                    className="group relative border border-dracula-selection/80 bg-dracula-elevated/70 hover:border-dracula-purple/80 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 flex flex-col"
                  >
                    <span
                      className={`h-[2px] w-full ${PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length]}`}
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      onClick={() => onSelect(proj)}
                      className="p-5 text-left flex-1 flex flex-col cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="font-mono text-[11px] text-dracula-comment tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className="font-mono text-xs text-dracula-cyan group-hover:translate-x-1 transition-transform"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      </div>
                      <div className="font-display font-bold text-lg text-dracula-fg group-hover:text-dracula-pink transition-colors mb-2">
                        {proj.title}
                      </div>
                      <p className="font-sans text-xs sm:text-[13px] text-dracula-fg/70 leading-relaxed line-clamp-3">
                        {proj.content}
                      </p>
                    </button>

                    <div className="px-5 py-2.5 border-t border-dracula-selection/50 flex flex-wrap items-center gap-1.5">
                      {(proj.tech || []).slice(0, 3).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => onSelectTechFilter?.(t)}
                          className={`text-[11px] font-mono px-1.5 py-0.5 rounded-sm cursor-pointer transition-colors ${
                            activeTechFilter?.toLowerCase() === t.toLowerCase()
                              ? 'bg-dracula-pink/20 text-dracula-pink'
                              : 'bg-dracula-surface/80 text-dracula-purple hover:text-dracula-fg'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 02 / Path & Education — Interactive Vertical Timeline */}
        {allPathItems.length > 0 && (
          <section aria-label={lang === 'pt' ? 'Trajetória e formação' : 'Path and education'}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment">
                <span className="text-dracula-pink mr-1.5" aria-hidden="true">02 /</span>
                {lang === 'pt' ? 'Trajetória & Formação' : 'Path & Education'}
              </h2>

              <div
                className="flex items-center gap-4 font-mono text-xs"
                role="tablist"
                aria-label={lang === 'pt' ? 'Filtrar trajetória' : 'Filter timeline'}
              >
                {timelineTabs.map((tab) => {
                  const isActive = timelineTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setTimelineTab(tab.id)}
                      className={`relative pb-1 cursor-pointer transition-colors ${
                        isActive ? 'text-dracula-fg' : 'text-dracula-comment hover:text-dracula-fg'
                      }`}
                    >
                      {tab[lang] || tab.en}
                      {isActive && (
                        <motion.span
                          layoutId="timelineFilterUnderline"
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-dracula-purple"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {pathItems.length === 0 ? (
              <p className="py-4 border-t border-b border-dracula-selection/50 font-mono text-xs text-dracula-comment">
                {lang === 'pt'
                  ? 'Nenhum item corresponde ao filtro atual.'
                  : 'No timeline entries match the active filter.'}
              </p>
            ) : (
              <div className="border-l border-dracula-selection/70 ml-2 pl-5 space-y-1">
                {pathItems.map((entry) => {
                  const isEdu = entry.category === 'education';
                  return (
                    <button
                      key={entry.name}
                      type="button"
                      onClick={() => onSelect(entry)}
                      className="group relative w-full py-2.5 px-2.5 -mx-2.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-dracula-surface/35 transition-colors"
                    >
                      <span
                        className={`absolute -left-[22px] top-1/2 -translate-y-1/2 h-2 w-2 rounded-full transition-transform group-hover:scale-125 ${
                          isEdu ? 'bg-dracula-orange' : 'bg-dracula-pink'
                        }`}
                        aria-hidden="true"
                      />
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-mono text-[11px] uppercase shrink-0 w-8 ${
                            isEdu ? 'text-dracula-orange' : 'text-dracula-pink'
                          }`}
                        >
                          {isEdu ? 'edu' : 'exp'}
                        </span>
                        <span className="font-sans text-sm sm:text-[15px] text-dracula-fg/90 group-hover:text-dracula-fg truncate">
                          {entry.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {(entry.tech || [])[0] && (
                          <span className="hidden sm:inline font-mono text-[11px] text-dracula-comment">
                            {entry.tech[0]}
                          </span>
                        )}
                        <span
                          className="font-mono text-xs text-dracula-comment group-hover:text-dracula-cyan group-hover:translate-x-0.5 transition-all"
                          aria-hidden="true"
                        >
                          →
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* 03 / Play & Talk Strip */}
        <section aria-label={lang === 'pt' ? 'Terminal e interativos' : 'Play and talk'}>
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment mb-4">
            <span className="text-dracula-yellow mr-1.5" aria-hidden="true">03 /</span>
            {lang === 'pt' ? 'Jogar & Conversar' : 'Play & Talk'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-dracula-selection/80 bg-dracula-darker/50 divide-y md:divide-y-0 md:divide-x divide-dracula-selection/70">
            <button
              type="button"
              onClick={() => onRunCommand?.('doom')}
              className="group p-4 text-left hover:bg-dracula-surface/35 transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div>
                <div className="font-mono text-xs font-medium text-dracula-green mb-1">
                  $ doom
                </div>
                <p className="font-sans text-xs text-dracula-fg/75 leading-relaxed">
                  {lang === 'pt'
                    ? 'Raycaster 3D em Dracula: enfrente demônios e ache a saída em E1M1.'
                    : '3D Dracula raycaster: fight through E1M1 and find the green exit.'}
                </p>
              </div>
              <span className="font-mono text-[11px] text-dracula-green group-hover:translate-x-0.5 transition-transform">
                {lang === 'pt' ? 'jogar →' : 'play →'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onRunCommand?.('incident')}
              className="group p-4 text-left hover:bg-dracula-surface/35 transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div>
                <div className="font-mono text-xs font-medium text-dracula-orange mb-1">
                  $ incident
                </div>
                <p className="font-sans text-xs text-dracula-fg/75 leading-relaxed">
                  {lang === 'pt'
                    ? 'Simulador Tier 3: resolva uma escalação P1 de sexta às 17:55.'
                    : 'Tier 3 simulator: debug a P1 Friday 17:55 customer escalation.'}
                </p>
              </div>
              <span className="font-mono text-[11px] text-dracula-orange group-hover:translate-x-0.5 transition-transform">
                {lang === 'pt' ? 'iniciar →' : 'start →'}
              </span>
            </button>

            <div className="p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs font-medium text-dracula-cyan">
                    $ talk {currentTopic}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTalkCursor((c) => c + 1)}
                    className="font-mono text-[11px] text-dracula-comment hover:text-dracula-cyan cursor-pointer transition-colors"
                  >
                    {lang === 'pt' ? 'próximo ↻' : 'next take ↻'}
                  </button>
                </div>
                <p className="font-sans text-xs text-dracula-fg/75 leading-relaxed line-clamp-3">
                  {talkTake}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRunCommand?.(`talk ${currentTopic}`)}
                className="font-mono text-[11px] text-dracula-cyan hover:underline underline-offset-4 text-left cursor-pointer"
              >
                {lang === 'pt' ? 'rodar no terminal →' : 'open in shell →'}
              </button>
            </div>
          </div>
        </section>
      </motion.article>
    );
  }

  const categoryLabel =
    CATEGORY_LABELS[item.category]?.[lang] || CATEGORY_LABELS.about[lang];

  return (
    <motion.article
      key={item.name}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
    >
      {/* Breadcrumb + Category */}
      <div className="flex items-center justify-between gap-3 text-xs font-mono text-dracula-comment mb-4">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          {onGoHome ? (
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-dracula-fg transition-colors cursor-pointer"
            >
              ~
            </button>
          ) : (
            <span>~</span>
          )}
          <span>/</span>
          <span>{item.category || 'file'}</span>
          <span>/</span>
          <span className="text-dracula-fg/80 truncate">{item.name}</span>
        </div>
        <span className="text-[10px] tracking-widest text-dracula-pink shrink-0">
          {categoryLabel}
        </span>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-dracula-fg mb-5 break-words">
        {item.title}
      </h1>

      <p className="font-sans text-base sm:text-[17px] leading-7 text-dracula-fg/85 max-w-[64ch] mb-9 whitespace-pre-wrap break-words">
        {item.content}
      </p>

      {/* 2-Column Editorial Spec Layout */}
      {(learnings.length > 0 || tech.length > 0 || item.url) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-dracula-selection/60 pt-7">
          {learnings.length > 0 && (
            <section
              aria-label={lang === 'pt' ? 'Notas Técnicas' : 'Technical Notes'}
              className={tech.length > 0 || item.url ? 'lg:col-span-7' : 'lg:col-span-12'}
            >
              <h2 className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment mb-3">
                <span className="text-dracula-yellow mr-1.5 select-none" aria-hidden="true">
                  ##
                </span>
                {lang === 'pt' ? 'Notas Técnicas' : 'Technical Notes'}
              </h2>
              <ul className="border-t border-dracula-selection/40">
                {learnings.map((learning, idx) => (
                  <li
                    key={learning}
                    className="py-2.5 border-b border-dracula-selection/40 flex items-baseline gap-3 text-sm font-sans text-dracula-fg/85"
                  >
                    <span className="font-mono text-xs text-dracula-green tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="break-words">{learning}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(tech.length > 0 || item.url) && (
            <aside className={`${learnings.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-6`}>
              {tech.length > 0 && (
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment mb-3">
                    STACK
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {tech.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          onSelectTechFilter?.(tag);
                          onGoHome?.();
                        }}
                        className="text-xs font-mono text-dracula-purple bg-dracula-surface hover:border-dracula-purple/60 border border-transparent px-2.5 py-1 rounded-sm cursor-pointer transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {item.url && (
                <div className="pt-2 border-t border-dracula-selection/40">
                  <div className="font-mono text-[11px] uppercase tracking-widest text-dracula-comment mb-2">
                    {lang === 'pt' ? 'CÓDIGO' : 'SOURCE'}
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-dracula-cyan hover:underline underline-offset-4 inline-block"
                  >
                    {lang === 'pt' ? 'Ver repositório ↗' : 'Visit repository ↗'}
                  </a>
                </div>
              )}
            </aside>
          )}
        </div>
      )}

      {(prevItem || nextItem) && (
        <nav
          aria-label={lang === 'pt' ? 'Navegação entre arquivos' : 'File navigation'}
          className="border-t border-dracula-selection/60 mt-10 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs"
        >
          {prevItem ? (
            <button
              type="button"
              onClick={() => onSelect(prevItem)}
              className="group p-3 border border-dracula-selection/60 hover:border-dracula-purple/70 text-left cursor-pointer transition-colors"
            >
              <div className="text-[10px] uppercase tracking-widest text-dracula-comment mb-1">
                ← {lang === 'pt' ? 'Anterior' : 'Previous'}
              </div>
              <div className="text-dracula-fg/90 group-hover:text-dracula-pink truncate transition-colors">
                {prevItem.title || prevItem.name}
              </div>
            </button>
          ) : (
            <span />
          )}

          {nextItem ? (
            <button
              type="button"
              onClick={() => onSelect(nextItem)}
              className="group p-3 border border-dracula-selection/60 hover:border-dracula-purple/70 text-right cursor-pointer transition-colors"
            >
              <div className="text-[10px] uppercase tracking-widest text-dracula-comment mb-1">
                {lang === 'pt' ? 'Próximo' : 'Next'} →
              </div>
              <div className="text-dracula-fg/90 group-hover:text-dracula-cyan truncate transition-colors">
                {nextItem.title || nextItem.name}
              </div>
            </button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </motion.article>
  );
}
