'use client';

import { motion } from 'framer-motion';

export default function FileViewer({
  item,
  lang = 'pt',
  prevItem,
  nextItem,
  onSelect,
  onRunCommand
}) {
  if (!item) {
    return (
      <section
        aria-label={lang === 'pt' ? 'Estado vazio do terminal' : 'Empty terminal workspace'}
        className="mb-10 py-6 font-mono text-sm"
      >
        <p className="text-dracula-comment mb-3">
          {lang === 'pt' ? '~ (nenhum arquivo aberto)' : '~ (buffer cleared)'}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {['cat about.md', 'ls', 'help'].map((cmd) => (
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

  return (
    <motion.article
      key={item.name}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16 }}
      className="mb-10"
    >
      <p className="text-xs font-mono text-dracula-comment mb-3">
        {item.path || item.name}
      </p>

      <h1 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight text-dracula-fg mb-5 break-words">
        <span className="text-dracula-pink font-mono font-normal mr-2.5 select-none" aria-hidden="true">
          #
        </span>
        {item.title}
      </h1>

      <p className="font-sans text-[15px] sm:text-base leading-7 text-dracula-fg/85 max-w-[65ch] mb-8 whitespace-pre-wrap break-words">
        {item.content}
      </p>

      {learnings.length > 0 && (
        <section
          aria-label={lang === 'pt' ? 'Notas Técnicas' : 'Technical Notes'}
          className="mb-8"
        >
          <h2 className="font-mono text-xs uppercase tracking-wider text-dracula-comment mb-3">
            <span className="text-dracula-yellow mr-1.5 select-none" aria-hidden="true">
              ##
            </span>
            {lang === 'pt' ? 'Notas Técnicas' : 'Technical Notes'}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm font-sans text-dracula-fg/85 max-w-[65ch]">
            {learnings.map((learning) => (
              <li key={learning} className="flex items-start gap-2">
                <span className="text-dracula-green font-mono shrink-0" aria-hidden="true">
                  →
                </span>
                <span className="break-words">{learning}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(tech.length > 0 || item.url) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tech.map((tag) => (
              <span
                key={tag}
                className="text-xs font-mono text-dracula-purple bg-dracula-selection/35 px-2 py-0.5 rounded-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-dracula-cyan hover:underline underline-offset-4 shrink-0 self-start sm:self-auto"
            >
              {lang === 'pt' ? 'Ver repositório ↗' : 'Visit repository ↗'}
            </a>
          )}
        </div>
      )}

      {(prevItem || nextItem) && (
        <nav
          aria-label={lang === 'pt' ? 'Navegação entre arquivos' : 'File navigation'}
          className="border-t border-dracula-selection/50 mt-8 pt-4 flex items-center justify-between gap-3 font-mono text-xs"
        >
          {prevItem ? (
            <button
              type="button"
              onClick={() => onSelect(prevItem)}
              className="text-dracula-comment hover:text-dracula-fg transition-colors min-w-0 truncate cursor-pointer"
            >
              ← {prevItem.name}
            </button>
          ) : (
            <span />
          )}

          {nextItem ? (
            <button
              type="button"
              onClick={() => onSelect(nextItem)}
              className="text-dracula-comment hover:text-dracula-fg transition-colors min-w-0 truncate cursor-pointer ml-auto"
            >
              {nextItem.name} →
            </button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </motion.article>
  );
}
