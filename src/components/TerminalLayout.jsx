import { Sun, Moon, Menu, X } from 'lucide-react';
import { useState, useEffect, cloneElement } from 'react';
import { motion } from 'framer-motion';

export default function TerminalLayout({
  children,
  sidebar,
  terminalDock,
  theme,
  setTheme,
  lang,
  setLang,
  activePath = '~',
  onOpenPalette,
  openTabs = [],
  activeTabId,
  onSelectTab,
  onCloseTab
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  useEffect(() => {
    if (!isSidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeSidebar();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  const handleMainMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="flex h-dvh w-full bg-dracula-bg overflow-hidden text-dracula-fg">
      {/* Sidebar - Mobile Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden ${
          isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
        onClick={closeSidebar}
      />

      {/* Sidebar Container */}
      <div
        className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 ease-out lg:relative lg:translate-x-0 lg:shrink-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {cloneElement(sidebar, { onClose: closeSidebar })}
      </div>

      {/* Terminal Main Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden relative">
        {/* Header Bar */}
        <header className="flex shrink-0 h-11 items-center justify-between gap-2 bg-dracula-darker px-3 sm:px-5 border-b border-dracula-selection/70 z-30">
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-1.5 -ml-1 text-dracula-comment hover:text-dracula-fg transition-colors shrink-0"
              aria-label={isSidebarOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            {openTabs.length > 0 ? (
              <div
                className="flex items-center gap-0.5 overflow-x-auto min-w-0 font-mono text-xs"
                role="tablist"
                aria-label={lang === 'pt' ? 'Abas abertas' : 'Open tabs'}
              >
                {openTabs.map((tab) => {
                  const isActive = tab.id === activeTabId;
                  const canClose = tab.id !== 'about.md' && onCloseTab;
                  return (
                    <div
                      key={tab.id}
                      className={`group relative flex items-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-dracula-bg/75 text-dracula-fg'
                          : 'text-dracula-comment hover:text-dracula-fg hover:bg-dracula-bg/35'
                      }`}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onSelectTab?.(tab)}
                        className="px-3 py-2.5 text-xs cursor-pointer truncate max-w-[160px]"
                      >
                        {tab.label}
                      </button>
                      {canClose && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCloseTab(tab.id);
                          }}
                          aria-label={`Close tab ${tab.label}`}
                          className={`pr-2 pl-0.5 py-1 text-[11px] leading-none cursor-pointer transition-opacity ${
                            isActive
                              ? 'text-dracula-comment hover:text-dracula-pink opacity-100'
                              : 'text-dracula-comment hover:text-dracula-pink opacity-0 group-hover:opacity-100 focus:opacity-100'
                          }`}
                        >
                          ×
                        </button>
                      )}
                      {isActive && (
                        <motion.span
                          layoutId="activeTabIndicator"
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-dracula-pink"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs font-mono truncate flex items-center gap-1 min-w-0">
                <span className="text-dracula-fg/90 border-b-2 border-dracula-pink py-2.5 truncate">
                  {activePath}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0 font-mono text-xs">
            {onOpenPalette && (
              <button
                type="button"
                onClick={onOpenPalette}
                className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 border border-dracula-selection/80 text-[11px] text-dracula-comment hover:text-dracula-fg hover:border-dracula-purple/70 transition-colors cursor-pointer"
                aria-label={lang === 'pt' ? 'Abrir paleta de comandos' : 'Open command palette'}
              >
                <span>{lang === 'pt' ? 'buscar' : 'jump'}</span>
                <span className="text-dracula-purple">Ctrl+K</span>
              </button>
            )}

            <div className="flex items-center gap-1.5" role="group" aria-label="Language switch">
              <button
                type="button"
                onClick={() => setLang('pt')}
                className={`cursor-pointer transition-colors ${
                  lang === 'pt'
                    ? 'text-dracula-fg underline underline-offset-4 decoration-dracula-purple font-medium'
                    : 'text-dracula-comment hover:text-dracula-fg'
                }`}
                aria-pressed={lang === 'pt'}
              >
                pt
              </button>
              <span className="text-dracula-selection">/</span>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`cursor-pointer transition-colors ${
                  lang === 'en'
                    ? 'text-dracula-fg underline underline-offset-4 decoration-dracula-purple font-medium'
                    : 'text-dracula-comment hover:text-dracula-fg'
                }`}
                aria-pressed={lang === 'en'}
              >
                en
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1 text-dracula-comment hover:text-dracula-fg transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main
          onMouseMove={handleMainMouseMove}
          className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-8 sm:px-10 sm:py-12 lg:px-16 lg:py-14 dracula-spotlight text-dracula-fg relative"
        >
          {children}
        </main>

        {/* Docked Interactive Shell */}
        {terminalDock && (
          <div className="shrink-0 border-t border-dracula-selection/80 bg-dracula-darker/95 px-4 sm:px-6 lg:px-10 py-3">
            {terminalDock}
          </div>
        )}

        {/* Bottom Status Bar */}
        <footer className="flex shrink-0 items-center justify-between gap-2 bg-dracula-darker px-4 sm:px-6 py-1.5 border-t border-dracula-selection/60 text-[11px] font-mono text-dracula-comment">
          <span className="truncate">
            gustavo@me — {activePath}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-dracula-comment/80">
              [ / ] {lang === 'pt' ? 'navegar' : 'prev/next'}
            </span>
            <span>
              {theme === 'dark' ? 'dracula' : 'alucard'} · {lang}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
