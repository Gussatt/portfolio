'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const ACTION_COMMANDS = [
  { id: 'cmd-doom', cmd: 'doom', pt: 'Jogar DOOM (E1M1)', en: 'Play DOOM (E1M1)', tag: 'bin' },
  { id: 'cmd-incident', cmd: 'incident', pt: 'Simulador de Incidente P1', en: 'P1 Incident Simulator', tag: 'bin' },
  { id: 'cmd-stack', cmd: 'stack', pt: 'Stack técnica agregada', en: 'Aggregated tech stack', tag: 'cli' },
  { id: 'cmd-talk', cmd: 'talk', pt: 'Modo conversa (Curious Talker)', en: 'Curious Talker mode', tag: 'cli' },
  { id: 'cmd-now', cmd: 'now', pt: 'O que estou fazendo agora', en: "What I'm up to right now", tag: 'cli' },
  { id: 'cmd-idea', cmd: 'idea', pt: 'Gerar ideia de projeto', en: 'Random weekend project idea', tag: 'cli' },
  { id: 'cmd-ping-fatec', cmd: 'ping fatec', pt: 'Checar energia da FATEC-SP', en: 'Check FATEC-SP power', tag: 'cli' },
  { id: 'cmd-neofetch', cmd: 'neofetch', pt: 'Resumo do sistema', en: 'System summary', tag: 'cli' }
];

export default function CommandPalette({
  isOpen,
  onClose,
  allFiles = [],
  lang = 'pt',
  theme = 'dark',
  onSelectFile,
  onRunCommand,
  onToggleLang,
  onToggleTheme
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const id = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(id);
  }, [isOpen]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (text) => !q || String(text).toLowerCase().includes(q);

    const fileGroup = lang === 'pt' ? 'Arquivos' : 'Files';
    const cmdGroup = lang === 'pt' ? 'Comandos & Interativos' : 'Interactive & Commands';
    const prefGroup = lang === 'pt' ? 'Preferências' : 'Preferences';

    const fileEntries = allFiles
      .filter((f) => matches(`${f.title || ''} ${f.name} ${f.path || ''} ${(f.tech || []).join(' ')}`))
      .map((f) => ({
        id: `file-${f.path || f.name}`,
        group: fileGroup,
        label: f.title || f.name,
        meta: f.path || f.name,
        run: () => onSelectFile(f)
      }));

    const cmdEntries = ACTION_COMMANDS
      .filter((c) => matches(`${c.cmd} ${c.pt} ${c.en}`))
      .map((c) => ({
        id: c.id,
        group: cmdGroup,
        label: `$ ${c.cmd}`,
        meta: c[lang] || c.en,
        run: () => onRunCommand(c.cmd)
      }));

    const prefEntries = [
      {
        id: 'pref-lang',
        group: prefGroup,
        label: lang === 'pt' ? 'Switch language to English' : 'Mudar idioma para Português',
        meta: lang === 'pt' ? 'pt → en' : 'en → pt',
        run: () => onToggleLang(lang === 'pt' ? 'en' : 'pt')
      },
      {
        id: 'pref-theme',
        group: prefGroup,
        label:
          theme === 'dark'
            ? lang === 'pt'
              ? 'Alternar para tema Alucard (Claro)'
              : 'Switch to Alucard (Light) theme'
            : lang === 'pt'
              ? 'Alternar para tema Dracula (Escuro)'
              : 'Switch to Dracula (Dark) theme',
        meta: theme === 'dark' ? 'dracula → alucard' : 'alucard → dracula',
        run: () => onToggleTheme(theme === 'dark' ? 'light' : 'dark')
      }
    ].filter((p) => matches(`${p.label} ${p.meta}`));

    return [...fileEntries, ...cmdEntries, ...prefEntries];
  }, [query, allFiles, lang, theme, onSelectFile, onRunCommand, onToggleLang, onToggleTheme]);

  const closeAndReset = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const safeIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAndReset();
        return;
      }
      if (e.key === 'ArrowDown' && items.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % items.length);
        return;
      }
      if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        return;
      }
      if (e.key === 'Enter' && items[safeIndex]) {
        e.preventDefault();
        items[safeIndex].run();
        closeAndReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center pt-[14vh] px-4"
      onClick={closeAndReset}
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt' ? 'Paleta de comandos' : 'Command palette'}
    >
      <div
        className="w-full max-w-lg bg-dracula-darker border border-dracula-selection font-mono overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-dracula-selection/80">
          <span className="text-dracula-pink text-xs shrink-0">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              lang === 'pt'
                ? 'Buscar arquivos, comandos ou ações...'
                : 'Jump to file, run command, or toggle setting...'
            }
            className="w-full bg-transparent border-none outline-none text-sm text-dracula-fg placeholder:text-dracula-comment"
            aria-label={lang === 'pt' ? 'Filtrar paleta de comandos' : 'Filter command palette'}
          />
          <span className="text-[10px] text-dracula-comment shrink-0">esc</span>
        </div>

        <div className="max-h-80 overflow-y-auto py-1">
          {items.length === 0 ? (
            <p className="px-4 py-6 text-xs text-dracula-comment text-center">
              {lang === 'pt' ? 'Nenhum resultado encontrado.' : 'No matching entries.'}
            </p>
          ) : (
            items.map((item, idx) => {
              const showGroup = idx === 0 || items[idx - 1].group !== item.group;
              const isSelected = idx === safeIndex;
              return (
                <div key={item.id}>
                  {showGroup && (
                    <div className="px-3.5 pt-2.5 pb-1 text-[10px] uppercase tracking-widest text-dracula-comment">
                      {item.group}
                    </div>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      closeAndReset();
                    }}
                    className={`w-full px-3.5 py-2 flex items-center justify-between gap-3 text-left text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-dracula-selection/65 text-dracula-fg border-l-2 border-dracula-pink'
                        : 'text-dracula-fg/80 hover:bg-dracula-selection/30 border-l-2 border-transparent'
                    }`}
                  >
                    <span className="truncate font-medium">{item.label}</span>
                    <span className="text-[11px] text-dracula-comment truncate shrink-0 max-w-[45%]">
                      {item.meta}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-3.5 py-1.5 border-t border-dracula-selection/70 flex items-center justify-between text-[10px] text-dracula-comment">
          <span>↑↓ {lang === 'pt' ? 'navegar' : 'navigate'} · ↵ {lang === 'pt' ? 'executar' : 'run'}</span>
          <span>Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
