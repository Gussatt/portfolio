import { Sun, Moon, Menu, X } from 'lucide-react';
import { useState, useEffect, cloneElement } from 'react';

export default function TerminalLayout({
  children,
  sidebar,
  theme,
  setTheme,
  lang,
  setLang,
  activePath = '~'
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

  return (
    <div className="flex h-dvh w-full bg-dracula-bg overflow-hidden text-dracula-fg transition-colors duration-300">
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
        <header className="flex shrink-0 h-11 items-center justify-between gap-2 bg-dracula-darker px-4 sm:px-6 border-b border-dracula-selection/70 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-1.5 -ml-1.5 text-dracula-comment hover:text-dracula-fg transition-colors shrink-0"
              aria-label={isSidebarOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="text-xs font-mono truncate flex items-center gap-1 min-w-0">
              <span className="text-dracula-fg/90 border-b-2 border-dracula-pink py-2.5 truncate">
                {activePath}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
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
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-7 sm:px-10 sm:py-10 lg:px-14 lg:py-12 bg-dracula-bg text-dracula-fg relative">
          {children}
        </main>

        {/* Bottom Status Bar */}
        <footer className="flex shrink-0 items-center justify-between gap-2 bg-dracula-darker/70 px-4 sm:px-6 py-1.5 border-t border-dracula-selection/60 text-[11px] font-mono text-dracula-comment">
          <span className="truncate">
            gustavo@me — {activePath}
          </span>
          <span className="shrink-0">
            {theme === 'dark' ? 'dracula' : 'alucard'} · {lang}
          </span>
        </footer>
      </div>
    </div>
  );
}
