'use client';

import { useState, useEffect, useRef, useMemo, useSyncExternalStore } from 'react';
import { AnimatePresence } from 'framer-motion';
import TerminalLayout from '@/components/TerminalLayout';
import SidebarTree from '@/components/SidebarTree';
import FileViewer from '@/components/FileViewer';
import DoomPlayer from '@/components/DoomPlayer';
import IncidentSimulator from '@/components/IncidentSimulator';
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

export default function PortfolioClient({ portfolioData }) {
  const detectedLang = useSyncExternalStore(emptySubscribe, detectInitialLang, getServerLang);
  const [manualLang, setLang] = useState(null);
  const lang = manualLang ?? detectedLang;
  const [theme, setTheme] = useState('dark');
  const [cwd, setCwd] = useState('~');
  const [isDoomOpen, setIsDoomOpen] = useState(false);
  const [isIncidentOpen, setIsIncidentOpen] = useState(false);

  const aboutFile = portfolioData[lang]?.root?.children?.about || null;
  const [selectedItem, setSelectedItem] = useState(aboutFile);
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

  const handleSelectFile = (file) => {
    setIsDoomOpen(false);
    setIsIncidentOpen(false);
    setSelectedItem(file);
    if (file) {
      captureEvent('portfolio_file_viewed', {
        file: file.path || file.name,
        category: file.category || 'about',
        lang
      });
    }
  };

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    captureEvent('language_changed', { lang: nextLang });
  };

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    captureEvent('theme_changed', { theme: nextTheme });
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
    }
    if (result.setLang) setLang(result.setLang);
    if (result.setTheme) setTheme(result.setTheme);
    if (result.openUrl && typeof window !== 'undefined') {
      window.open(result.openUrl, '_blank', 'noopener,noreferrer');
    }
    if (result.launchDoom) {
      setIsIncidentOpen(false);
      setIsDoomOpen(true);
      captureEvent('doom_launched', { lang });
    }
    if (result.launchIncident) {
      setIsDoomOpen(false);
      setIsIncidentOpen(true);
      captureEvent('incident_launched', { lang });
    }

    setHistory((prev) => [
      ...prev,
      { cmd: trimmed, output: result.output, status: result.status, path: cwd }
    ]);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const isPlayerOpen = isDoomOpen || isIncidentOpen;
  const activePath = isDoomOpen
    ? '~/bin/doom'
    : isIncidentOpen
      ? '~/bin/incident'
      : displayedItem?.path || displayedItem?.name || cwd;

  return (
    <TerminalLayout
      sidebar={
        <SidebarTree
          data={currentData}
          onSelect={handleSelectFile}
          selectedItem={isPlayerOpen ? null : displayedItem}
          lang={lang}
        />
      }
      theme={theme}
      setTheme={handleThemeChange}
      lang={lang}
      setLang={handleLangChange}
      activePath={activePath}
    >
      <div className="max-w-3xl mx-auto w-full flex flex-col min-h-full">
        <div className="flex-1">
          {isDoomOpen ? (
            <DoomPlayer lang={lang} onExit={() => setIsDoomOpen(false)} />
          ) : isIncidentOpen ? (
            <IncidentSimulator lang={lang} onExit={() => setIsIncidentOpen(false)} />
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
              />
            </AnimatePresence>
          )}

          {!isPlayerOpen && history.length > 0 && (
            <section
              aria-label={lang === 'pt' ? 'Histórico de comandos' : 'Command output history'}
              className="mb-5 pt-4 border-t border-dracula-selection/50 font-mono text-xs sm:text-sm"
            >
              <div className="flex items-center justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-[11px] text-dracula-comment hover:text-dracula-fg transition-colors cursor-pointer"
                  aria-label={lang === 'pt' ? 'Limpar histórico' : 'Clear output'}
                >
                  {lang === 'pt' ? 'limpar saída' : 'clear output'}
                </button>
              </div>
              <div className="space-y-3">
                {history.map((h, i) => (
                  <div key={i}>
                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-dracula-green font-medium shrink-0">gustavo@me</span>
                      <span className="text-dracula-purple shrink-0">{h.path || '~'}</span>
                      <span className="text-dracula-pink shrink-0">$</span>
                      <span className="break-all text-dracula-fg">{h.cmd}</span>
                    </div>
                    {h.output && (
                      <pre
                        className={`mt-1 ml-2 sm:ml-4 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed ${
                          h.status === 'error'
                            ? 'text-dracula-red'
                            : h.status === 'success'
                              ? 'text-dracula-green'
                              : 'text-dracula-fg/80'
                        }`}
                      >
                        {h.output}
                      </pre>
                    )}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
            </section>
          )}
        </div>

        {!isPlayerOpen && (
          <div className="shrink-0">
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
        )}
      </div>
    </TerminalLayout>
  );
}
