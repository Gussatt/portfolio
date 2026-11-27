'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TerminalLayout from '@/components/TerminalLayout';
import SidebarTree from '@/components/SidebarTree';
import TerminalCommandInput from '@/components/TerminalCommandInput';

export default function PortfolioClient({ portfolioData }) {
  const [lang, setLang] = useState('pt');
  const [theme, setTheme] = useState('dark');
  // Get about file for the current language
  const aboutFile = portfolioData[lang].root.children.about;
  const [selectedItem, setSelectedItem] = useState(aboutFile || null);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    // Apply theme class to body
    document.body.classList.toggle('theme-light', theme === 'light');
  }, [theme]);

  // Derived state: get the item to display based on the selected name and current language
  const displayedItem = (() => {
    if (!selectedItem) return null;
    
    const findFileByName = (obj, name) => {
      if (obj.type === 'file' && obj.name === name) return obj;
      if (obj.children) {
        for (const child of Object.values(obj.children)) {
          const found = findFileByName(child, name);
          if (found) return found;
        }
      }
      return null;
    };
    
    return findFileByName(portfolioData[lang].root, selectedItem.name);
  })();

  const currentData = portfolioData[lang];

  const handleCommand = (cmd) => {
    const args = cmd.split(' ');
    const command = args[0].toLowerCase();
    let output = '';

    switch (command) {
      case 'cat': {
        const fileName = args[1];
        if (!fileName) {
          output = lang === 'pt' ? 'cat: falta o operando arquivo' : 'cat: missing file operand';
        } else {
          const findFile = (obj) => {
            if (obj.type === 'file' && (obj.name === fileName || obj.name === `${fileName}.md`)) {
              return obj;
            }
            if (obj.children) {
              for (const child of Object.values(obj.children)) {
                const found = findFile(child);
                if (found) return found;
              }
            }
            return null;
          };
          const file = findFile(currentData.root);
          if (file) {
            setSelectedItem(file);
            output = lang === 'pt' ? `Lendo ${file.name}...` : `Reading ${file.name}...`;
          } else {
            output = lang === 'pt' ? `cat: ${fileName}: Arquivo ou diretório inexistente` : `cat: ${fileName}: No such file or directory`;
          }
        }
        break;
      }
      case 'clear':
        setHistory([]);
        setSelectedItem(null);
        return;
      case 'help':
        output = lang === 'pt'
          ? 'Comandos disponíveis: cat, clear, help, whoami, date, lang [pt|en], theme [light|dark]'
          : 'Available commands: cat, clear, help, whoami, date, lang [pt|en], theme [light|dark]';
        break;
      case 'whoami':
        output = lang === 'pt'
          ? 'Gustavo Saturnino - Engenheiro de software.'
          : 'Gustavo Saturnino - Software Engineer.';
        break;
      case 'date':
        output = new Date().toString();
        break;
      case 'lang':
        if (args[1] === 'en' || args[1] === 'pt') {
          setLang(args[1]);
          output = args[1] === 'en' ? 'Language switched to English.' : 'Idioma alterado para Português.';
        } else {
          output = lang === 'pt' ? 'Uso: lang [pt|en]' : 'Usage: lang [pt|en]';
        }
        break;
      case 'theme':
        if (args[1] === 'light' || args[1] === 'dark') {
          setTheme(args[1]);
          output = lang === 'pt' ? `Tema alterado para ${args[1]}.` : `Theme switched to ${args[1]}.`;
        } else {
          output = lang === 'pt' ? 'Uso: theme [light|dark]' : 'Usage: theme [light|dark]';
        }
        break;
      default:
        output = lang === 'pt' ? `comando não encontrado: ${command}` : `command not found: ${command}`;
    }

    setHistory(prev => [...prev, { cmd, output }]);
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <TerminalLayout
      sidebar={<SidebarTree data={currentData} onSelect={setSelectedItem} lang={lang} />}
      theme={theme}
      setTheme={setTheme}
      lang={lang}
      setLang={setLang}
    >
      <div className="flex flex-col min-h-full">
        <div className="flex-1">
          {/* Render Selected Item */}
          <AnimatePresence mode="wait">
            {displayedItem && (
              <motion.div
                key={displayedItem.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 sm:mb-8 p-3.5 sm:p-6 bg-dracula-selection/30 rounded-lg border border-dracula-selection"
              >
                <h1 className="text-xl sm:text-2xl lg:text-3xl text-dracula-pink font-bold mb-2.5 sm:mb-4 break-words">{displayedItem.title}</h1>
                <p className="text-sm sm:text-base lg:text-lg leading-relaxed mb-4 sm:mb-6 whitespace-pre-wrap break-words">{displayedItem.content}</p>
                <div className="bg-dracula-selection p-3 sm:p-4 rounded-lg mb-4 border-l-4 border-dracula-yellow shadow-inner">
                  <h2 className="text-dracula-yellow font-bold uppercase text-xs mb-2">
                    {lang === 'pt' ? 'Notas Técnicas' : 'Technical Notes'}
                  </h2>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
                    {displayedItem.learnings.map(l => (
                      <li key={l} className="flex items-start"><span className="text-dracula-green mr-2 shrink-0 mt-0.5">➜</span> <span className="break-words">{l}</span></li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {displayedItem.tech.map(t => (
                      <span key={t} className="bg-dracula-purple/20 text-dracula-purple px-2 py-1 rounded text-xs border border-dracula-purple/30 font-bold">
                        {t}
                      </span>
                    ))}
                  </div>
                  {displayedItem.url && (
                    <a 
                      href={displayedItem.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-dracula-cyan hover:underline flex items-center space-x-1 shrink-0 self-start sm:self-auto"
                    >
                      <span>{lang === 'pt' ? 'Ver Repositório' : 'Visit Repository'}</span>
                      <span className="text-[10px]">↗</span>
                    </a>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-3 mt-4">
            {history.map((h, i) => (
              <div key={i} className="font-mono text-xs sm:text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-dracula-green font-bold shrink-0">gustavo@me</span>
                  <span className="text-dracula-pink shrink-0">$</span>
                  <span className="break-all">{h.cmd}</span>
                </div>
                <div className="text-dracula-comment mt-1 ml-2 sm:ml-4 whitespace-pre-wrap break-words">{h.output}</div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className="flex-shrink-0">
          <TerminalCommandInput 
            onCommand={handleCommand} 
            availableFiles={Object.values(currentData.root.children).reduce((acc, curr) => {
              const getFiles = (obj) => {
                if (obj.type === 'file') return [obj.name];
                if (obj.children) return Object.values(obj.children).flatMap(getFiles);
                return [];
              };
              return [...acc, ...getFiles(curr)];
            }, [])}
            lang={lang}
          />
          <div className="mt-2 text-[11px] sm:text-xs text-dracula-comment font-mono flex items-start sm:items-center gap-2">
            <span className="bg-dracula-selection px-1.5 py-0.5 rounded text-dracula-yellow shrink-0">TIP:</span>
            <span className="break-words">{lang === 'pt' ? 'Comandos: cat [arquivo], help, whoami, date, lang [pt|en], theme [light|dark], clear' : 'Commands: cat [file], help, whoami, date, lang [pt|en], theme [light|dark], clear'}</span>
          </div>
        </div>
      </div>
    </TerminalLayout>
  );
}
