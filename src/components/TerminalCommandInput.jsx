import { useState, useEffect, useRef } from 'react';

export default function TerminalCommandInput({ onCommand, currentPath = '~', availableFiles = [], lang = 'en' }) {
  const [input, setInput] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    // Only auto-focus on desktop viewports so mobile doesn't pop up the keyboard on load
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      inputRef.current?.focus();
    }
  }, []);

  const suggestion = (() => {
    const parts = input.split(' ');
    if (parts[0] === 'cat' && parts[1] !== undefined) {
      const search = parts.slice(1).join(' ');
      if (search) {
        const found = availableFiles.find(f => f.startsWith(search));
        if (found && found !== search) {
          return found.slice(search.length);
        }
      }
    }
    return '';
  })();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onCommand(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if ((e.key === 'ArrowRight' || e.key === 'Tab') && suggestion) {
      e.preventDefault();
      setInput(input + suggestion);
    }
  };

  return (
    <div className="mt-4 border-t border-dracula-selection pt-3 sm:pt-4">
      <form onSubmit={handleSubmit} className="flex items-center space-x-1.5 sm:space-x-2 relative">
        <span className="text-dracula-green hidden sm:inline shrink-0">gustavo@me</span>
        <span className="text-dracula-green sm:hidden shrink-0">user</span>
        <span className="text-dracula-fg shrink-0">:</span>
        <span className="text-dracula-purple shrink-0">{currentPath}</span>
        <span className="text-dracula-pink shrink-0">$</span>
        <div className="relative flex-1 min-w-0 flex items-center">
          <input
            ref={inputRef}
            className="bg-transparent border-none outline-none w-full min-w-0 text-base sm:text-sm text-dracula-fg font-mono z-10"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck="false"
            autoComplete="off"
            autoCapitalize="off"
            aria-label={lang === 'pt' ? 'Entrada de comando do terminal' : 'Terminal command input'}
          />
          {suggestion && (
            <div className="absolute left-0 pointer-events-none text-base sm:text-sm text-dracula-comment font-mono flex truncate max-w-full">
              <span className="invisible whitespace-pre">{input}</span>
              <span>{suggestion}</span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
