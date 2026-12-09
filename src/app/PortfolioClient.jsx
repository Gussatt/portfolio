'use client';

import { useState, useEffect, useRef, useMemo, useSyncExternalStore } from 'react';
import { AnimatePresence } from 'framer-motion';
import TerminalLayout from '@/components/TerminalLayout';
import SidebarTree from '@/components/SidebarTree';
import FileViewer from '@/components/FileViewer';
import DoomPlayer from '@/components/DoomPlayer';
import IncidentSimulator from '@/components/IncidentSimulator';
import CommandPalette from '@/components/CommandPalette';
import TerminalCommandInput from '@/components/TerminalCommandInput';
import { executeCommand } from '@/utils/commands';
import { captureEvent } from '@/utils/analytics';

function collectFiles(node) {
  if (!node) return [];
  if (node.type === 'file') return [node];
  if (!node.children) return [];
  return Object.values(node.children).flatMap(collectFiles);
}

function collectDirs(node) {
  if (!node || node.type !== 'directory' || !node.children) return [];
  return Object.values(node.children)
    .filter((n) => n.type === 'directory')
    .flatMap((d) => [d.name, ...collectDirs(d)]);
}

const QUICK_COMMANDS = ['ls', 'stack', 'talk', 'incident', 'doom', 'neofetch', 'help', 'clear'];

function detectInitialLang() {
  if (typeof navigator === 'undefined') return 'en';
  const primary = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  return primary.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

const emptySubscribe = () => () => {};
const getServerLang = () => 'en';

function renderFormattedOutput(entry) {
  const { cmd, output, status } = entry;
  const verb = cmd.trim().split(/\s+/)[0].toLowerCase();

  if (verb === 'stack' && status === 'info' && output.includes('█')) {
    return (
      <pre className="mt-1 ml-2 sm:ml-4 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
        {output.split('\n').map((line, idx) => {
          const barIdx = line.indexOf('█');
          if (barIdx === -1) {
            return (
              <span key={idx} className="block text-dracula-comment">
                {line}
              </span>
            );
          }
          const label = line.slice(0, barIdx);
          const rest = line.slice(barIdx);
          const countMatch = rest.match(/^([█░\s]+)(.*)$/);
          return (
            <span key={idx} className="block">
              <span className="text-dracula-fg/90">{label}</span>
              <span className="text-dracula-purple">{countMatch?.[1] || rest}</span>
              <span className="text-dracula-cyan">{countMatch?.[2] || ''}</span>
            </span>
          );
        })}
      </pre>
    );
  }

  if (verb === 'neofetch' && status === 'info') {
    return (
      <pre className="mt-1 ml-2 sm:ml-4 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">
        {output.split('\n').map((line, idx) => {
          const ascii = line.slice(0, 22);
          const rest = line.slice(22);
          const colonIdx = rest.indexOf(':');
          return (
            <span key={idx} className="block">
              <span className="text-dracula-cyan">{ascii}</span>
              {colonIdx !== -1 ? (
                <>
                  <span className="text-dracula-purple">{rest.slice(0, colonIdx + 1)}</span>
                  <span className="text-dracula-fg/90">{rest.slice(colonIdx + 1)}</span>
                </>
              ) : (
                <span className="text-dracula-pink font-medium">{rest}</span>
              )}
            </span>
          );
        })}
      </pre>
    );
  }

  if (verb === 'ls' && status === 'info' && !cmd.includes(' -l')) {
    return (
      <div className="mt-1 ml-2 sm:ml-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs">
        {output.split(/\s+/).filter(Boolean).map((token, idx) => (
          <span
            key={`${token}-${idx}`}
            className={token.endsWith('/') ? 'text-dracula-purple font-medium' : 'text-dracula-fg/85'}
          >
            {token}
          </span>
        ))}
      </div>
    );
  }

  return (
    <pre
      className={`mt-1 ml-2 sm:ml-4 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed ${
        status === 'error'
          ? 'text-dracula-red'
          : status === 'success'
            ? 'text-dracula-green'
            : 'text-dracula-fg/80'
      }`}
    >
      {output}
    </pre>
  );
}

export default function PortfolioClient({ portfolioData }) {
  const detectedLang = useSyncExternalStore(emptySubscribe, detectInitialLang, getServerLang);
  const [manualLang, setLang] = useState(null);
  const lang = manualLang ?? detectedLang;
  const [theme, setTheme] = useState('dark');
  const [cwd, setCwd] = useState('~');
  const [isDoomOpen, setIsDoomOpen] = useState(false);
  const [isIncidentOpen, setIsIncidentOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isOutputCollapsed, setIsOutputCollapsed] = useState(false);
  const [isOutputExpanded, setIsOutputExpanded] = useState(false);
  const [activeTechFilter, setActiveTechFilter] = useState(null);

  const aboutFile = portfolioData[lang]?.root?.children?.about || null;
  const [selectedItem, setSelectedItem] = useState(aboutFile);
  const [openTabIds, setOpenTabIds] = useState(() => (aboutFile ? [aboutFile.name] : []));
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  useEffect(() => {
    document.body.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  const currentData = portfolioData[lang];
  const allFiles = useMemo(() => collectFiles(currentData?.root), [currentData]);
  const availableDirs = useMemo(() => collectDirs(currentData?.root), [currentData]);

  const displayedItem = useMemo(() => {
    if (!selectedItem) return null;
    return allFiles.find((f) => f.name === selectedItem.name) || null;
  }, [allFiles, selectedItem]);

  const currentIndex = displayedItem
    ? allFiles.findIndex((f) => f.name === displayedItem.name)
    : -1;
  const prevItem = currentIndex > 0 ? allFiles[currentIndex - 1] : null;
  const nextItem =
    currentIndex !== -1 && currentIndex < allFiles.length - 1
      ? allFiles[currentIndex + 1]
      : null;

  const availableFiles = useMemo(() => allFiles.map((f) => f.name), [allFiles]);
  const commandHistory = useMemo(() => history.map((h) => h.cmd), [history]);

  const addTabId = (id) => {
    setOpenTabIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleSelectFile = (file) => {
    setIsDoomOpen(false);
    setIsIncidentOpen(false);
    setSelectedItem(file);
    if (file) {
      addTabId(file.name);
      captureEvent('portfolio_file_viewed', {
        file: file.path || file.name,
        category: file.category || 'about',
        lang
      });
    }
  };

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || isPaletteOpen || isDoomOpen || isIncidentOpen) {
        return;
      }

      if (e.key === '[' && prevItem) {
        e.preventDefault();
        setIsDoomOpen(false);
        setIsIncidentOpen(false);
        setSelectedItem(prevItem);
        addTabId(prevItem.name);
      } else if (e.key === ']' && nextItem) {
        e.preventDefault();
        setIsDoomOpen(false);
        setIsIncidentOpen(false);
        setSelectedItem(nextItem);
        addTabId(nextItem.name);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isPaletteOpen, isDoomOpen, isIncidentOpen, prevItem, nextItem]);

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    captureEvent('language_changed', { lang: nextLang });
  };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    captureEvent('theme_changed', { theme: nextTheme });
  };

  const handleSelectTechFilter = (tag) => {
    if (!tag) {
      setActiveTechFilter(null);
      return;
    }
    setActiveTechFilter((prev) => (prev?.toLowerCase() === tag.toLowerCase() ? null : tag));
  };

  const handleCommand = (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const commandName = trimmed.split(/\s+/)[0].toLowerCase();
    const result = executeCommand(trimmed, {
      root: currentData.root,
      allFiles,
      cwd,
      lang,
      theme,
      history,
      activeItem: displayedItem
    });

    captureEvent('terminal_command_run', {
      command: commandName,
      status: result.status
    });

    if (result.clear) {
      setHistory([]);
      setSelectedItem(null);
      setIsDoomOpen(false);
      setIsIncidentOpen(false);
      return;
    }

    if (result.nextCwd !== undefined) setCwd(result.nextCwd);
    if (result.selectFile) {
      setIsDoomOpen(false);
      setIsIncidentOpen(false);
      setSelectedItem(result.selectFile);
      addTabId(result.selectFile.name);
    }
    if (result.setLang) setLang(result.setLang);
    if (result.setTheme) setTheme(result.setTheme);
    if (result.openUrl && typeof window !== 'undefined') {
      window.open(result.openUrl, '_blank', 'noopener,noreferrer');
    }
    if (result.launchDoom) {
      setIsIncidentOpen(false);
      setIsDoomOpen(true);
      addTabId('__doom__');
      captureEvent('doom_launched', { lang });
    }
    if (result.launchIncident) {
      setIsDoomOpen(false);
      setIsIncidentOpen(true);
      addTabId('__incident__');
      captureEvent('incident_launched', { lang });
    }

    setIsOutputCollapsed(false);
    setHistory((prev) => [
      ...prev,
      { cmd: trimmed, output: result.output, status: result.status, path: cwd }
    ]);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const openTabs = useMemo(() => {
    return openTabIds
      .map((id) => {
        if (id === '__doom__') {
          return { id, label: '~/bin/doom', path: '~/bin/doom', kind: 'doom' };
        }
        if (id === '__incident__') {
          return { id, label: '~/bin/incident', path: '~/bin/incident', kind: 'incident' };
        }
        const file = allFiles.find((f) => f.name === id);
        if (!file) return null;
        return { id: file.name, label: file.name, path: file.path || file.name, kind: 'file', file };
      })
      .filter(Boolean);
  }, [openTabIds, allFiles]);

  const activeTabId = isDoomOpen
    ? '__doom__'
    : isIncidentOpen
      ? '__incident__'
      : displayedItem?.name || null;

  const handleSelectTab = (tab) => {
    if (tab.kind === 'doom') {
      setIsIncidentOpen(false);
      setIsDoomOpen(true);
    } else if (tab.kind === 'incident') {
      setIsDoomOpen(false);
      setIsIncidentOpen(true);
    } else if (tab.file) {
      handleSelectFile(tab.file);
    }
  };

  const handleCloseTab = (tabId) => {
    setOpenTabIds((prev) => {
      const next = prev.filter((id) => id !== tabId);
      if (tabId === activeTabId) {
        const fallbackId = next[next.length - 1] || aboutFile?.name || null;
        if (fallbackId === '__doom__') {
          setIsIncidentOpen(false);
          setIsDoomOpen(true);
        } else if (fallbackId === '__incident__') {
          setIsDoomOpen(false);
          setIsIncidentOpen(true);
        } else {
          setIsDoomOpen(false);
          setIsIncidentOpen(false);
          const fallbackFile = allFiles.find((f) => f.name === fallbackId) || null;
          setSelectedItem(fallbackFile);
        }
      }
      return next;
    });
  };

  const isPlayerOpen = isDoomOpen || isIncidentOpen;
  const activeMode = isDoomOpen ? 'doom' : isIncidentOpen ? 'incident' : null;
  const activePath = isDoomOpen
    ? '~/bin/doom'
    : isIncidentOpen
      ? '~/bin/incident'
      : displayedItem?.path || displayedItem?.name || cwd;

  const terminalDock = !isPlayerOpen ? (
    <div className="max-w-4xl mx-auto w-full">
      {history.length > 0 && (
        <section
          aria-label={lang === 'pt' ? 'Histórico de comandos' : 'Command output history'}
          className="mb-3 pb-3 border-b border-dracula-selection/60 font-mono text-xs"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] text-dracula-comment">
            <button
              type="button"
              onClick={() => setIsOutputCollapsed((prev) => !prev)}
              className="hover:text-dracula-fg transition-colors cursor-pointer"
            >
              {isOutputCollapsed
                ? lang === 'pt'
                  ? `▸ mostrar saída (${history.length})`
                  : `▸ show output (${history.length})`
                : lang === 'pt'
                  ? '▾ saída do terminal'
                  : '▾ terminal output'}
            </button>
            <div className="flex items-center gap-3">
              {!isOutputCollapsed && (
                <button
                  type="button"
                  onClick={() => setIsOutputExpanded((prev) => !prev)}
                  className="hover:text-dracula-fg transition-colors cursor-pointer"
                >
                  {isOutputExpanded
                    ? lang === 'pt'
                      ? 'compactar'
                      : 'compact'
                    : lang === 'pt'
                      ? 'expandir'
                      : 'expand'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setHistory([])}
                className="hover:text-dracula-fg transition-colors cursor-pointer"
                aria-label={lang === 'pt' ? 'Limpar histórico' : 'Clear output'}
              >
                {lang === 'pt' ? 'limpar saída' : 'clear output'}
              </button>
            </div>
          </div>

          {!isOutputCollapsed && (
            <div
              className={`${isOutputExpanded ? 'max-h-80' : 'max-h-44'} overflow-y-auto space-y-2.5 pr-1 transition-all`}
            >
              {history.map((h, i) => (
                <div key={i}>
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-dracula-green font-medium shrink-0">gustavo@me</span>
                    <span className="text-dracula-purple shrink-0">{h.path || '~'}</span>
                    <span className="text-dracula-pink shrink-0">$</span>
                    <span className="break-all text-dracula-fg">{h.cmd}</span>
                  </div>
                  {h.output && renderFormattedOutput(h)}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </section>
      )}

      <TerminalCommandInput
        onCommand={handleCommand}
        currentPath={cwd}
        availableFiles={availableFiles}
        availableDirs={availableDirs}
        commandHistory={commandHistory}
        lang={lang}
      />

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-dracula-comment">
        {QUICK_COMMANDS.map((cmd, idx) => (
          <span key={cmd} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">·</span>}
            <button
              type="button"
              onClick={() => handleCommand(cmd)}
              className="hover:text-dracula-fg transition-colors cursor-pointer"
            >
              {cmd}
            </button>
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <>
      <TerminalLayout
        sidebar={
          <SidebarTree
            data={currentData}
            onSelect={handleSelectFile}
            selectedItem={isPlayerOpen ? null : displayedItem}
            lang={lang}
            onLaunchDoom={() => handleCommand('doom')}
            onLaunchIncident={() => handleCommand('incident')}
            activeMode={activeMode}
            onOpenPalette={() => setIsPaletteOpen(true)}
          />
        }
        terminalDock={terminalDock}
        theme={theme}
        setTheme={handleThemeChange}
        lang={lang}
        setLang={handleLangChange}
        activePath={activePath}
        onOpenPalette={() => setIsPaletteOpen(true)}
        openTabs={openTabs}
        activeTabId={activeTabId}
        onSelectTab={handleSelectTab}
        onCloseTab={handleCloseTab}
      >
        <div className="max-w-4xl mx-auto w-full">
          {isDoomOpen ? (
            <DoomPlayer lang={lang} onExit={() => handleCloseTab('__doom__')} />
          ) : isIncidentOpen ? (
            <IncidentSimulator lang={lang} onExit={() => handleCloseTab('__incident__')} />
          ) : (
            <AnimatePresence mode="wait">
              <FileViewer
                key={displayedItem ? displayedItem.name : 'empty'}
                item={displayedItem}
                lang={lang}
                prevItem={prevItem}
                nextItem={nextItem}
                onSelect={handleSelectFile}
                onRunCommand={handleCommand}
                allFiles={allFiles}
                onGoHome={() => handleSelectFile(aboutFile)}
                activeTechFilter={activeTechFilter}
                onSelectTechFilter={handleSelectTechFilter}
              />
            </AnimatePresence>
          )}
        </div>
      </TerminalLayout>

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        allFiles={allFiles}
        lang={lang}
        theme={theme}
        onSelectFile={handleSelectFile}
        onRunCommand={handleCommand}
        onToggleLang={handleLangChange}
        onToggleTheme={handleThemeChange}
      />
    </>
  );
}
