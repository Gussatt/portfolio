import { Sun, Moon, Globe, Menu, X } from 'lucide-react';
import { useState, useEffect, cloneElement } from 'react';

export default function TerminalLayout({ children, sidebar, theme, setTheme, lang, setLang }) {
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
      <div className={`
        fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden
        ${isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
      `} onClick={closeSidebar} />

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 ease-out lg:relative lg:translate-x-0 lg:shrink-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {cloneElement(sidebar, { onClose: closeSidebar })}
      </div>
      
      {/* Terminal Main Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden relative">
        {/* Header Bar */}
        <header className="flex shrink-0 items-center justify-between gap-2 bg-dracula-selection px-3 sm:px-4 py-2 border-b border-dracula-bg z-30">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 -ml-2 rounded text-dracula-comment hover:text-dracula-fg transition-colors shrink-0"
              aria-label={isSidebarOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div className="hidden sm:flex space-x-2 shrink-0">
              <div className="h-3 w-3 rounded-full bg-dracula-red" />
              <div className="h-3 w-3 rounded-full bg-dracula-orange" />
              <div className="h-3 w-3 rounded-full bg-dracula-green" />
            </div>
            <div className="text-xs font-mono text-dracula-comment truncate">
              gustavo-saturnino — -zsh
            </div>
          </div>

          <div className="flex items-center space-x-1 sm:space-x-3 text-dracula-comment shrink-0">
            <button 
              onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} 
              className="p-1.5 sm:p-1 rounded hover:text-dracula-fg transition-colors flex items-center space-x-1"
              aria-label="Toggle Language"
            >
              <Globe size={15} />
              <span className="text-[11px] sm:text-[10px] uppercase font-bold">{lang}</span>
            </button>
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-1.5 sm:p-1 rounded hover:text-dracula-fg transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 font-mono text-dracula-fg relative">
          {children}
        </main>
      </div>
    </div>
  );
}
