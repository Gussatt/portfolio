import { useState, useEffect, useRef } from 'react';
import { COMMANDS } from '@/utils/commands';
import { TALK_TOPICS, PING_TARGETS } from '@/utils/terminalPersonality';

export default function TerminalCommandInput({
  onCommand,
  currentPath = '~',
  availableFiles = [],
  availableDirs = [],
  commandHistory = [],
  lang = 'en'
}) {
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      inputRef.current?.focus();
    }
  }, []);

  const suggestion = (() => {
    if (!input) return '';
    const hasSpace = input.includes(' ');
    const parts = input.split(' ');
    const cmd = parts[0].toLowerCase();

    if (!hasSpace) {
      const match = COMMANDS.find((c) => c.startsWith(cmd) && c !== cmd);
      return match ? match.slice(cmd.length) : '';
    }

    const arg = parts.slice(1).join(' ');
    if (!arg) return '';

    if (cmd === 'cat' || cmd === 'open') {
      const candidates =
        cmd === 'open' ? ['github', 'linkedin', 'repo', ...availableFiles] : availableFiles;
      const match = candidates.find((f) => f.startsWith(arg) && f !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'cd' || cmd === 'ls' || cmd === 'tree') {
      const dirs = ['~', '..', ...availableDirs];
      const match = dirs.find((d) => d.startsWith(arg) && d !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'man') {
      const match = COMMANDS.find((c) => c.startsWith(arg) && c !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'lang') {
      const match = ['pt', 'en'].find((l) => l.startsWith(arg) && l !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'theme') {
      const match = ['dark', 'light'].find((t) => t.startsWith(arg) && t !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'talk') {
      const match = TALK_TOPICS.find((t) => t.startsWith(arg) && t !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'ping') {
      const match = PING_TARGETS.find((p) => p.startsWith(arg) && p !== arg);
      return match ? match.slice(arg.length) : '';
    }
    return '';
  })();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onCommand(input.trim());
      setInput('');
      setHistoryIndex(-1);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.key === 'ArrowRight' || e.key === 'Tab') && suggestion) {
      e.preventDefault();
      setInput(input + suggestion);
      return;
    }

    if (e.key === 'ArrowUp' && commandHistory.length > 0) {
      e.preventDefault();
      const nextIdx =
        historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistory[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown' && historyIndex !== -1) {
      e.preventDefault();
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIdx);
        setInput(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <div className="border-t border-dracula-selection/60 pt-4">
      <form onSubmit={handleSubmit} className="flex items-center space-x-1.5 sm:space-x-2 relative">
        <span className="text-dracula-green font-mono font-medium hidden sm:inline shrink-0">
          gustavo@me
        </span>
        <span className="text-dracula-green font-mono font-medium sm:hidden shrink-0">
          user
        </span>
        <span className="text-dracula-comment font-mono shrink-0">:</span>
        <span className="text-dracula-purple font-mono shrink-0">{currentPath}</span>
        <span className="text-dracula-pink font-mono shrink-0">$</span>

        <div className="relative flex-1 min-w-0 flex items-center">
          <input
            ref={inputRef}
            className="bg-transparent border-none outline-none w-full min-w-0 text-sm text-dracula-fg placeholder:text-dracula-comment/70 font-mono z-10"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHistoryIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder={lang === 'pt' ? 'help, ls, neofetch, doom...' : 'help, ls, neofetch, doom...'}
            spellCheck="false"
            autoComplete="off"
            autoCapitalize="off"
            aria-label={lang === 'pt' ? 'Entrada de comando do terminal' : 'Terminal command input'}
          />
          {suggestion && (
            <div className="absolute left-0 pointer-events-none text-sm text-dracula-comment font-mono flex truncate max-w-full">
              <span className="invisible whitespace-pre">{input}</span>
              <span>{suggestion}</span>
            </div>
          )}
        </div>

        {suggestion && (
          <span className="hidden sm:inline text-[11px] font-mono text-dracula-comment shrink-0">
            tab
          </span>
        )}
      </form>
    </div>
  );
}
