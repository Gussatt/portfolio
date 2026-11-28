import {
  getNowOutput,
  getStackOutput,
  getPingOutput,
  getTalkOutput,
  getIdeaOutput
} from './terminalPersonality';

export const COMMANDS = [
  'cat',
  'cd',
  'ls',
  'pwd',
  'tree',
  'grep',
  'find',
  'open',
  'neofetch',
  'now',
  'stack',
  'ping',
  'talk',
  'idea',
  'incident',
  'triage',
  'history',
  'echo',
  'uname',
  'man',
  'sudo',
  'doom',
  'whoami',
  'date',
  'lang',
  'theme',
  'help',
  'clear'
];

const MAN_PAGES = {
  cat: {
    pt: 'cat [arquivo] — Abre e exibe o conteúdo de um arquivo no buffer.',
    en: 'cat [file] — Open and render a file in the main buffer.'
  },
  cd: {
    pt: 'cd [diretório] — Altera o diretório de trabalho atual (~, .., pasta).',
    en: 'cd [dir] — Change the current working directory (~, .., folder).'
  },
  ls: {
    pt: 'ls [-l|-la] [diretório] — Lista arquivos e diretórios.',
    en: 'ls [-l|-la] [dir] — List directory contents.'
  },
  pwd: {
    pt: 'pwd — Imprime o caminho completo do diretório atual.',
    en: 'pwd — Print the current working directory.'
  },
  tree: {
    pt: 'tree [diretório] — Exibe a árvore de arquivos.',
    en: 'tree [dir] — Display the file hierarchy tree.'
  },
  grep: {
    pt: 'grep <termo> — Busca texto dentro de todos os arquivos do portfólio.',
    en: 'grep <term> — Search for text across all portfolio files.'
  },
  find: {
    pt: 'find [padrão] — Lista caminhos de arquivos correspondentes ao padrão.',
    en: 'find [pattern] — List file paths matching an optional pattern.'
  },
  open: {
    pt: 'open <arquivo|github|linkedin|repo> — Abre um arquivo, GitHub, LinkedIn ou repositório.',
    en: 'open <file|github|linkedin|repo> — Open a file, GitHub, LinkedIn, or active repository.'
  },
  neofetch: {
    pt: 'neofetch — Exibe informações do sistema e perfil em ASCII.',
    en: 'neofetch — Display system and portfolio summary in ASCII.'
  },
  now: {
    pt: 'now — Exibe o foco atual, trabalho, estudos e localização.',
    en: 'now — Show current focus, work, studies, and location.'
  },
  stack: {
    pt: 'stack — Agrega e exibe as tecnologias indexadas nos arquivos do portfólio.',
    en: 'stack — Aggregate and display technologies across portfolio files.'
  },
  ping: {
    pt: 'ping [gustavo|fatec|braze] — Testa conectividade simulada com alvos do portfólio.',
    en: 'ping [gustavo|fatec|braze] — Run a simulated ping against portfolio targets.'
  },
  talk: {
    pt: 'talk [support|ai|projects|tinkering] — Notas rápidas sobre suporte, IA e projetos.',
    en: 'talk [support|ai|projects|tinkering] — Quick notes on support, AI, and projects.'
  },
  idea: {
    pt: 'idea — Sugere uma ideia aleatória de projeto ou experimento de fim de semana.',
    en: 'idea — Suggest a random weekend project or tinkering idea.'
  },
  incident: {
    pt: 'incident — Inicia o simulador interativo de triagem de incidentes Tier 3.',
    en: 'incident — Launch the interactive Tier 3 incident triage simulator.'
  },
  triage: {
    pt: 'triage — Alias para "incident": inicia o simulador de triagem de incidentes.',
    en: 'triage — Alias for "incident": launch the incident triage simulator.'
  },
  history: {
    pt: 'history — Lista os comandos executados nesta sessão.',
    en: 'history — Show numbered command history for this session.'
  },
  echo: {
    pt: 'echo [texto] — Imprime texto e expande variáveis ($USER, $PWD, $LANG, $THEME, $SHELL).',
    en: 'echo [text] — Print text and expand variables ($USER, $PWD, $LANG, $THEME, $SHELL).'
  },
  uname: {
    pt: 'uname [-a] — Exibe informações do kernel e sistema.',
    en: 'uname [-a] — Print system kernel information.'
  },
  man: {
    pt: 'man <comando> — Exibe o manual de uso de um comando.',
    en: 'man <cmd> — Display the manual entry for a command.'
  },
  sudo: {
    pt: 'sudo <comando> — Executa um comando com privilégios elevados.',
    en: 'sudo <cmd> — Execute a command with superuser privileges.'
  },
  doom: {
    pt: 'doom — Inicia o DOOM (E1M1: Dracula Techbase) diretamente no terminal.',
    en: 'doom — Launch playable DOOM (E1M1: Dracula Techbase) inside the terminal.'
  },
  whoami: {
    pt: 'whoami — Exibe o usuário e cargo atual.',
    en: 'whoami — Print current user and role.'
  },
  date: {
    pt: 'date — Exibe data e hora atuais.',
    en: 'date — Display current date and time.'
  },
  lang: {
    pt: 'lang [pt|en] — Alterna o idioma do portfólio.',
    en: 'lang [pt|en] — Switch portfolio language.'
  },
  theme: {
    pt: 'theme [dark|light] — Alterna entre os temas Dracula e Alucard.',
    en: 'theme [dark|light] — Switch between Dracula and Alucard themes.'
  },
  help: {
    pt: 'help — Lista todos os comandos disponíveis.',
    en: 'help — List all available commands.'
  },
  clear: {
    pt: 'clear — Limpa o histórico e fecha o arquivo aberto.',
    en: 'clear — Clear terminal output and close the active buffer.'
  }
};

export function getNodeAtPath(root, path) {
  if (!root) return null;
  if (!path || path === '~' || path === '/') return root;

  const parts = path.replace(/^~\/?/, '').split('/').filter(Boolean);
  let current = root;
  for (const part of parts) {
    if (!current.children || !current.children[part]) return null;
    current = current.children[part];
  }
  return current;
}

export function resolveDirectoryPath(root, cwd, target) {
  if (!target || target === '~' || target === '/') {
    return { path: '~', node: root };
  }

  const baseParts = target.startsWith('~/')
    ? []
    : (cwd || '~').replace(/^~\/?/, '').split('/').filter(Boolean);

  const rawParts = target.replace(/^~\/?/, '').split('/').filter(Boolean);
  const stack = [...baseParts];

  for (const part of rawParts) {
    if (part === '.') continue;
    if (part === '..') {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(part);
    }
  }

  const nextPath = stack.length === 0 ? '~' : `~/${stack.join('/')}`;
  const node = getNodeAtPath(root, nextPath);
  if (!node || node.type !== 'directory') return null;

  return { path: nextPath, node };
}

export function resolveFile(root, allFiles, cwd, target) {
  if (!target) return null;
  const clean = target.replace(/^\.\//, '');

  // Check relative to cwd first when not starting with ~/
  if (!clean.startsWith('~/') && cwd && cwd !== '~') {
    const cwdNode = getNodeAtPath(root, cwd);
    if (cwdNode?.children) {
      const stem = clean.replace(/\.md$/, '');
      const localMatch = Object.values(cwdNode.children).find(
        (n) => n.type === 'file' && (n.name === clean || n.name === `${stem}.md`)
      );
      if (localMatch) return localMatch;
    }
  }

  const normalized = clean.replace(/^~\//, '');
  return (
    allFiles.find((f) => {
      const relPath = (f.path || f.name).replace(/^~\//, '');
      const relNoExt = relPath.replace(/\.md$/, '');
      return (
        f.name === clean ||
        f.name === `${clean}.md` ||
        relPath === normalized ||
        relNoExt === normalized
      );
    }) || null
  );
}

function formatTreeLines(node, prefix = '', isLast = true) {
  const connector = isLast ? '└── ' : '├── ';
  const label = node.type === 'directory' ? `${node.name}/` : node.name;
  const lines = [`${prefix}${connector}${label}`];

  if (node.type === 'directory' && node.children) {
    const entries = Object.values(node.children);
    const childPrefix = `${prefix}${isLast ? '    ' : '│   '}`;
    entries.forEach((child, idx) => {
      lines.push(...formatTreeLines(child, childPrefix, idx === entries.length - 1));
    });
  }
  return lines;
}

function renderTreeOutput(node) {
  const entries = Object.values(node?.children || {});
  const lines = [node?.path || node?.name || '~'];
  entries.forEach((child, idx) => {
    lines.push(...formatTreeLines(child, '', idx === entries.length - 1));
  });
  return lines.join('\n');
}

export function executeCommand(rawCmd, context) {
  const { root, allFiles, cwd = '~', lang = 'pt', theme = 'dark', history = [], activeItem = null } = context;
  const trimmed = rawCmd.trim();
  if (!trimmed) return { output: '', status: 'info' };

  const args = trimmed.split(/\s+/);
  const command = args[0].toLowerCase();

  switch (command) {
    case 'cd': {
      const target = args[1];
      const resolved = resolveDirectoryPath(root, cwd, target);
      if (!resolved) {
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? `cd: ${target}: Diretório inexistente`
              : `cd: ${target}: No such directory`
        };
      }
      return {
        status: 'info',
        nextCwd: resolved.path,
        output: ''
      };
    }

    case 'pwd': {
      const unixPath = cwd === '~' ? '/home/gustavo' : `/home/gustavo/${cwd.replace(/^~\//, '')}`;
      return { status: 'info', output: unixPath };
    }

    case 'ls': {
      const rest = args.slice(1);
      const longMode = rest.some((a) => a === '-l' || a === '-la' || a === '-al');
      const dirArg = rest.find((a) => !a.startsWith('-'));
      const resolved = resolveDirectoryPath(root, cwd, dirArg || '.');

      if (!resolved) {
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? `ls: não foi possível acessar '${dirArg}': Diretório inexistente`
              : `ls: cannot access '${dirArg}': No such directory`
        };
      }

      const entries = Object.values(resolved.node.children || {});
      if (!longMode) {
        return {
          status: 'info',
          output: entries.map((n) => (n.type === 'directory' ? `${n.name}/` : n.name)).join('   ')
        };
      }

      const lines = entries.map((n) => {
        if (n.type === 'directory') {
          return `drwxr-xr-x  gustavo  ${String(Object.keys(n.children || {}).length).padStart(4, ' ')}  ${n.name}/`;
        }
        const bytes = (n.content || '').length;
        return `-rw-r--r--  gustavo  ${String(bytes).padStart(4, ' ')}  ${n.name}`;
      });
      return { status: 'info', output: lines.join('\n') };
    }

    case 'cat': {
      const target = args[1];
      if (!target) {
        return {
          status: 'error',
          output: lang === 'pt' ? 'cat: falta o operando arquivo' : 'cat: missing file operand'
        };
      }
      const file = resolveFile(root, allFiles, cwd, target);
      if (!file) {
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? `cat: ${target}: Arquivo ou diretório inexistente`
              : `cat: ${target}: No such file or directory`
        };
      }
      return {
        status: 'success',
        selectFile: file,
        output: lang === 'pt' ? `Lendo ${file.path || file.name}...` : `Reading ${file.path || file.name}...`
      };
    }

    case 'open': {
      const target = args[1];
      if (!target) {
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? 'Uso: open <arquivo|github|linkedin|repo>'
              : 'Usage: open <file|github|linkedin|repo>'
        };
      }
      if (target.toLowerCase() === 'github') {
        return {
          status: 'success',
          openUrl: 'https://github.com/Gussatt',
          output: 'Opening https://github.com/Gussatt...'
        };
      }
      if (target.toLowerCase() === 'linkedin') {
        return {
          status: 'success',
          openUrl: 'https://www.linkedin.com/in/gustavo-saturnino',
          output: 'Opening https://www.linkedin.com/in/gustavo-saturnino...'
        };
      }
      if (target.toLowerCase() === 'repo') {
        if (activeItem?.url) {
          return {
            status: 'success',
            openUrl: activeItem.url,
            output: `Opening ${activeItem.url}...`
          };
        }
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? 'Nenhum repositório associado ao arquivo atual.'
              : 'No repository URL associated with the current file.'
        };
      }

      const file = resolveFile(root, allFiles, cwd, target);
      if (!file) {
        return {
          status: 'error',
          output: lang === 'pt' ? `open: ${target}: não encontrado` : `open: ${target}: not found`
        };
      }
      return {
        status: 'success',
        selectFile: file,
        openUrl: file.url || undefined,
        output: file.url
          ? `Opening ${file.path || file.name} (${file.url})...`
          : `Opening ${file.path || file.name}...`
      };
    }

    case 'grep': {
      const query = args.slice(1).join(' ');
      if (!query) {
        return {
          status: 'error',
          output: lang === 'pt' ? 'Uso: grep <termo>' : 'Usage: grep <term>'
        };
      }
      const q = query.toLowerCase();
      const matches = [];
      for (const file of allFiles) {
        const fields = [
          file.title || '',
          file.content || '',
          ...(file.learnings || []),
          ...(file.tech || [])
        ];
        const hit = fields.find((f) => f.toLowerCase().includes(q));
        if (hit) {
          const snippet = hit.length > 90 ? `${hit.slice(0, 87)}...` : hit;
          matches.push(`${file.path || file.name}: ${snippet}`);
        }
      }
      return {
        status: matches.length ? 'info' : 'error',
        output:
          matches.length > 0
            ? matches.join('\n')
            : lang === 'pt'
              ? `grep: nenhuma ocorrência para "${query}"`
              : `grep: no matches for "${query}"`
      };
    }

    case 'find': {
      const pattern = (args[1] || '').toLowerCase();
      const paths = allFiles
        .map((f) => f.path || f.name)
        .filter((p) => !pattern || p.toLowerCase().includes(pattern));
      return {
        status: paths.length ? 'info' : 'error',
        output:
          paths.length > 0
            ? paths.join('\n')
            : lang === 'pt'
              ? 'find: nenhum arquivo encontrado'
              : 'find: no matching files'
      };
    }

    case 'tree': {
      const dirArg = args[1];
      const resolved = resolveDirectoryPath(root, cwd, dirArg || '.');
      if (!resolved) {
        return {
          status: 'error',
          output:
            lang === 'pt'
              ? `tree: ${dirArg}: Diretório inexistente`
              : `tree: ${dirArg}: No such directory`
        };
      }
      return { status: 'info', output: renderTreeOutput(resolved.node) };
    }

    case 'neofetch': {
      const info = [
        '       .--.          gustavo@portfolio',
        '      |o_o |         -----------------',
        '      |:_/ |         OS: Portfolio Linux x86_64',
        '     //   \\ \\        Role: Technical Support Engineer @ Braze',
        `    (|     | )       Theme: ${theme === 'dark' ? 'Dracula' : 'Alucard'}`,
        `   /'\\_   _/\`\\       Lang: ${lang.toUpperCase()}`,
        `   \\___)=(___/       Files: ${allFiles.length} markdown buffers`,
        '                     Shell: zsh · Next.js 16 · Tailwind v4'
      ];
      return { status: 'info', output: info.join('\n') };
    }

    case 'history': {
      if (history.length === 0) {
        return {
          status: 'info',
          output: lang === 'pt' ? '(histórico vazio)' : '(history is empty)'
        };
      }
      const lines = history.map((h, idx) => `${String(idx + 1).padStart(3, ' ')}  ${h.cmd}`);
      return { status: 'info', output: lines.join('\n') };
    }

    case 'echo': {
      const rawText = trimmed.slice(4).trim();
      const pwd = cwd === '~' ? '/home/gustavo' : `/home/gustavo/${cwd.replace(/^~\//, '')}`;
      const expanded = rawText
        .replace(/\$USER\b/g, 'gustavo')
        .replace(/\$PWD\b/g, pwd)
        .replace(/\$LANG\b/g, lang)
        .replace(/\$THEME\b/g, theme)
        .replace(/\$SHELL\b/g, '/bin/zsh');
      return { status: 'info', output: expanded };
    }

    case 'uname': {
      const all = args.includes('-a');
      return {
        status: 'info',
        output: all
          ? 'Linux gustavo-me 6.12.0-dracula #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux'
          : 'Linux'
      };
    }

    case 'man': {
      const topic = args[1]?.toLowerCase();
      if (!topic) {
        return {
          status: 'error',
          output: lang === 'pt' ? 'Qual manual você deseja? Ex: man doom' : 'What manual page do you want? Try: man doom'
        };
      }
      const entry = MAN_PAGES[topic];
      if (!entry) {
        return {
          status: 'error',
          output: lang === 'pt' ? `Sem entrada de manual para ${topic}` : `No manual entry for ${topic}`
        };
      }
      return { status: 'info', output: entry[lang] || entry.en };
    }

    case 'sudo': {
      return {
        status: 'error',
        output:
          lang === 'pt'
            ? 'gustavo não está no arquivo sudoers. Este incidente será reportado.'
            : 'gustavo is not in the sudoers file. This incident will be reported.'
      };
    }

    case 'doom': {
      return {
        status: 'success',
        launchDoom: true,
        output:
          lang === 'pt'
            ? 'Iniciando DOOM (E1M1: Dracula Techbase)...'
            : 'Launching DOOM (E1M1: Dracula Techbase)...'
      };
    }

    case 'now':
      return { status: 'info', output: getNowOutput(lang) };

    case 'stack':
      return { status: 'info', output: getStackOutput(allFiles, lang) };

    case 'ping':
      return { status: 'info', output: getPingOutput(args[1], lang) };

    case 'talk':
      return getTalkOutput(args[1], lang);

    case 'idea':
      return { status: 'info', output: getIdeaOutput(lang) };

    case 'incident':
    case 'triage':
      return {
        status: 'success',
        launchIncident: true,
        output:
          lang === 'pt'
            ? 'Iniciando simulador de incidentes Tier 3...'
            : 'Launching Tier 3 incident triage simulator...'
      };

    case 'clear':
      return { status: 'info', clear: true, output: '' };

    case 'help':
      return {
        status: 'info',
        output:
          lang === 'pt'
            ? [
                'Comandos disponíveis:',
                '  ls [-l] [pasta]   Lista arquivos e diretórios',
                '  cd [pasta]        Navega entre diretórios (~, ..)',
                '  pwd               Exibe o diretório atual',
                '  cat [arquivo]     Abre um arquivo no buffer',
                '  open <alvo>       Abre arquivo, "github", "linkedin" ou "repo"',
                '  grep <termo>      Busca texto nos arquivos',
                '  find [padrão]     Localiza arquivos por caminho',
                '  tree [pasta]      Exibe a árvore de arquivos',
                '  neofetch          Resumo do sistema em ASCII',
                '  now               Status atual, trabalho e estudos',
                '  stack             Tecnologias indexadas no portfólio',
                '  ping [alvo]       Ping simulado (gustavo, fatec, braze)',
                '  talk [tópico]     Notas sobre support, ai, projects, tinkering',
                '  idea              Ideia rápida de projeto/lab',
                '  incident          Simulador interativo de incidente (alias: triage)',
                '  doom              Jogue DOOM no terminal',
                '  man <cmd>         Manual de um comando',
                '  echo / uname / history / sudo / whoami / date',
                '  lang [pt|en]      Alterna idioma',
                '  theme [dark|light] Alterna Dracula / Alucard',
                '  clear             Limpa saída e fecha o arquivo'
              ].join('\n')
            : [
                'Available commands:',
                '  ls [-l] [dir]     List files and directories',
                '  cd [dir]          Change directory (~, ..)',
                '  pwd               Print working directory',
                '  cat [file]        Open a file in the buffer',
                '  open <target>     Open file, "github", "linkedin", or "repo"',
                '  grep <term>       Search text across all files',
                '  find [pattern]    Find files by path',
                '  tree [dir]        Display file hierarchy tree',
                '  neofetch          ASCII system & profile summary',
                '  now               Current status, work, and studies',
                '  stack             Technologies indexed across portfolio',
                '  ping [target]     Simulated ping (gustavo, fatec, braze)',
                '  talk [topic]      Notes on support, ai, projects, tinkering',
                '  idea              Random tinkering / project idea',
                '  incident          Interactive incident simulator (alias: triage)',
                '  doom              Play DOOM inside the terminal',
                '  man <cmd>         Show manual for a command',
                '  echo / uname / history / sudo / whoami / date',
                '  lang [pt|en]      Switch language',
                '  theme [dark|light] Switch Dracula / Alucard',
                '  clear             Clear output and close active buffer'
              ].join('\n')
      };

    case 'whoami':
      return {
        status: 'info',
        output: 'Gustavo Saturnino — Technical Support Engineer @ Braze'
      };

    case 'date':
      return {
        status: 'info',
        output: new Date().toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', {
          dateStyle: 'full',
          timeStyle: 'medium'
        })
      };

    case 'lang':
      if (args[1] === 'en' || args[1] === 'pt') {
        return {
          status: 'success',
          setLang: args[1],
          output: args[1] === 'en' ? 'Language switched to English.' : 'Idioma alterado para Português.'
        };
      }
      return {
        status: 'error',
        output: lang === 'pt' ? 'Uso: lang [pt|en]' : 'Usage: lang [pt|en]'
      };

    case 'theme':
      if (args[1] === 'light' || args[1] === 'dark') {
        return {
          status: 'success',
          setTheme: args[1],
          output: lang === 'pt' ? `Tema alterado para ${args[1]}.` : `Theme switched to ${args[1]}.`
        };
      }
      return {
        status: 'error',
        output: lang === 'pt' ? 'Uso: theme [light|dark]' : 'Usage: theme [light|dark]'
      };

    default:
      return {
        status: 'error',
        output:
          lang === 'pt'
            ? `comando não encontrado: ${command} (digite 'help')`
            : `command not found: ${command} (type 'help')`
      };
  }
}
