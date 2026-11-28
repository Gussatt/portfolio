export const TALK_TOPICS = ['support', 'ai', 'projects', 'tinkering'];
export const PING_TARGETS = ['gustavo', 'fatec', 'braze'];

function getLang(lang) {
  return lang === 'pt' ? 'pt' : 'en';
}

function pickEntry(items, index) {
  if (typeof index === 'number' && Number.isFinite(index)) {
    const safeIdx = ((Math.trunc(index) % items.length) + items.length) % items.length;
    return items[safeIdx];
  }
  return items[Math.floor(Math.random() * items.length)];
}

const NOW_CONTENT = {
  pt: [
    '[STATUS ATUAL — gustavo@sp]',
    '  Cargo:     Technical Support Engineer @ Braze (Tier 3 / Incidentes)',
    '  Estudos:   Bacharelado em IA @ UNIVESP + exploração livre de sistemas',
    '  Foco:      Automação com agentes de IA, tooling interno e PKM no Obsidian',
    '  Local:     São Paulo, BR (UTC-3) — rodando café e terminal em paralelo'
  ].join('\n'),
  en: [
    '[NOW — gustavo@sp]',
    '  Role:      Technical Support Engineer @ Braze (Tier 3 / Incidents)',
    '  Studying:  B.S. in Artificial Intelligence @ UNIVESP + deep-dive tinkering',
    '  Focus:     AI agent workflows, internal diagnostic tooling, Obsidian PKM',
    '  Location:  São Paulo, BR (UTC-3) — fueled by coffee and terminal buffers'
  ].join('\n')
};

export function getNowOutput(lang = 'pt') {
  return NOW_CONTENT[getLang(lang)];
}

export function getStackOutput(allFiles = [], lang = 'pt') {
  const l = getLang(lang);
  const counts = new Map();
  let filesWithTech = 0;

  for (const file of allFiles || []) {
    const techList = Array.isArray(file?.tech) ? file.tech : [];
    const cleaned = techList.map((item) => String(item).trim()).filter(Boolean);
    if (cleaned.length > 0) filesWithTech += 1;

    for (const tech of cleaned) {
      const key = tech.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label: tech, count: 1 });
      }
    }
  }

  if (counts.size === 0) {
    return l === 'pt'
      ? 'Nenhuma tecnologia indexada nos arquivos carregados.'
      : 'No tech stack metadata found in the loaded files.';
  }

  const sorted = [...counts.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
  const maxCount = sorted[0].count;
  const labelWidth = Math.min(24, Math.max(...sorted.map((s) => s.label.length), 10));

  const header =
    l === 'pt'
      ? `Stack indexada (${sorted.length} tecnologias em ${filesWithTech} arquivos):`
      : `Indexed stack (${sorted.length} technologies across ${filesWithTech} files):`;

  const lines = sorted.map(({ label, count }) => {
    const barLen = Math.max(1, Math.round((count / maxCount) * 8));
    const bar = `${'█'.repeat(barLen)}${'░'.repeat(8 - barLen)}`;
    return `  ${label.padEnd(labelWidth, ' ')}  ${bar}  ${count}x`;
  });

  return [header, ...lines].join('\n');
}

const PING_RESPONSES = {
  pt: {
    gustavo: [
      'PING gustavo.me (127.0.0.1): 56 bytes de dados',
      '64 bytes de gustavo.me: icmp_seq=1 ttl=64 tempo=0.42 ms',
      '64 bytes de gustavo.me: icmp_seq=2 ttl=64 tempo=0.38 ms',
      '64 bytes de gustavo.me: icmp_seq=3 ttl=64 tempo=0.40 ms',
      '--- gustavo.me estatísticas ---',
      '3 pacotes transmitidos, 3 recebidos, 0% perda · status: curioso & online'
    ].join('\n'),
    fatec: [
      'PING fatec-sp.edu.br (200.136.0.1): 56 bytes de dados',
      '64 bytes de fatec-sp: icmp_seq=1 ttl=57 tempo=12.4 ms · energia=ESTÁVEL',
      '64 bytes de fatec-sp: icmp_seq=2 ttl=57 tempo=11.9 ms · healthcheck=OK',
      '64 bytes de fatec-sp: icmp_seq=3 ttl=57 tempo=12.1 ms · servidores=NO AR',
      '--- fatec-sp estatísticas ---',
      '0% perda de pacotes · luz confirmada no campus (o healthcheck funcionou!)'
    ].join('\n'),
    braze: [
      'PING api.braze.com (104.18.0.1): 56 bytes de dados',
      '64 bytes de tier3-queue: icmp_seq=1 ttl=60 tempo=8.2 ms · rails=OK',
      '64 bytes de tier3-queue: icmp_seq=2 ttl=60 tempo=7.9 ms · logs=INDEXADOS',
      '64 bytes de tier3-queue: icmp_seq=3 ttl=60 tempo=8.1 ms · sla=VERDE',
      '--- braze estatísticas ---',
      '3 pacotes transmitidos, 3 recebidos, 0% perda · pronto para triagem'
    ].join('\n')
  },
  en: {
    gustavo: [
      'PING gustavo.me (127.0.0.1): 56 data bytes',
      '64 bytes from gustavo.me: icmp_seq=1 ttl=64 time=0.42 ms',
      '64 bytes from gustavo.me: icmp_seq=2 ttl=64 time=0.38 ms',
      '64 bytes from gustavo.me: icmp_seq=3 ttl=64 time=0.40 ms',
      '--- gustavo.me ping statistics ---',
      '3 packets transmitted, 3 received, 0% packet loss · status: curious & online'
    ].join('\n'),
    fatec: [
      'PING fatec-sp.edu.br (200.136.0.1): 56 data bytes',
      '64 bytes from fatec-sp: icmp_seq=1 ttl=57 time=12.4 ms · power=STABLE',
      '64 bytes from fatec-sp: icmp_seq=2 ttl=57 time=11.9 ms · healthcheck=OK',
      '64 bytes from fatec-sp: icmp_seq=3 ttl=57 time=12.1 ms · servers=UP',
      '--- fatec-sp ping statistics ---',
      '0% packet loss · campus electricity confirmed (the healthcheck lives!)'
    ].join('\n'),
    braze: [
      'PING api.braze.com (104.18.0.1): 56 data bytes',
      '64 bytes from tier3-queue: icmp_seq=1 ttl=60 time=8.2 ms · rails=OK',
      '64 bytes from tier3-queue: icmp_seq=2 ttl=60 time=7.9 ms · logs=INDEXED',
      '64 bytes from tier3-queue: icmp_seq=3 ttl=60 time=8.1 ms · sla=GREEN',
      '--- braze ping statistics ---',
      '3 packets transmitted, 3 received, 0% packet loss · ready for incident triage'
    ].join('\n')
  }
};

export function getPingOutput(host, lang = 'pt') {
  const l = getLang(lang);
  const target = (host || 'gustavo').trim().toLowerCase();

  if (PING_TARGETS.includes(target)) {
    return PING_RESPONSES[l][target];
  }

  const targetsList = PING_TARGETS.join(', ');
  return l === 'pt'
    ? `ping: host '${target}' fora da rede local. Alvos conhecidos: ${targetsList}.`
    : `ping: host '${target}' is outside the local lab. Known targets: ${targetsList}.`;
}

const TALK_ENTRIES = {
  pt: {
    support: [
      '[talk:support] Bom suporte técnico Tier 3 é trabalho de detetive: reproduza antes de assumir, leia o código antes de escalar e traduza stack traces em próximos passos claros.',
      '[talk:support] Os melhores diagnósticos nascem da empatia com o cliente somada à leitura fria dos logs e do código-fonte.'
    ],
    ai: [
      '[talk:ai] Agentes de IA brilham quando o contexto é bem estruturado. Por isso trato meu Obsidian Second Brain como uma interface limpa entre notas humanas e automação.',
      '[talk:ai] Estudar IA na UNIVESP enquanto construo workflows reais me lembra todo dia: fundamentos matemáticos e bom design de sistema andam juntos.'
    ],
    projects: [
      '[talk:projects] Do Healthcheck da FATEC para checar se o prédio tinha energia ao Second Brain em Markdown, meus projetos favoritos resolvem dores reais com o mínimo de atrito.',
      '[talk:projects] Se um projeto me ensina um novo modelo mental — como transformar um portfólio em um terminal Dracula navegável — já valeu o fim de semana.'
    ],
    tinkering: [
      '[talk:tinkering] Mexer em coisas por curiosidade é onde o aprendizado gruda. Quebre um config, leia a fonte, conserte e anote o porquê.',
      '[talk:tinkering] Gosto de manter um lab leve: scripts em Bash, testes rápidos e ferramentas que tornam tarefas repetitivas quase instantâneas.'
    ]
  },
  en: {
    support: [
      '[talk:support] Great Tier 3 support is detective work: reproduce before assuming, read the codebase before escalating, and turn raw stack traces into clear next steps.',
      '[talk:support] The best incident resolutions combine customer empathy with calm, methodical log and source-code inspection.'
    ],
    ai: [
      '[talk:ai] AI agents shine when context is clean and deliberate — that is why my Obsidian Second Brain treats Markdown notes as structured agent memory.',
      '[talk:ai] Studying AI at UNIVESP while building practical workflows keeps reminding me that math fundamentals and systems engineering reinforce each other.'
    ],
    projects: [
      '[talk:projects] From a FATEC-SP electricity Healthcheck page to an AI-ready Second Brain, my favorite builds solve weird real-world problems with minimal friction.',
      '[talk:projects] If a side project teaches me a new mental model — like turning a portfolio into a Dracula terminal — it was a weekend well spent.'
    ],
    tinkering: [
      '[talk:tinkering] Tinkering is where concepts actually stick: break a config, trace why it failed, fix it cleanly, and write down the pattern.',
      '[talk:tinkering] I like keeping a lightweight lab around: Bash scripts, quick prototypes, and small internal tools that shave minutes off daily friction.'
    ]
  }
};

export function getTalkOutput(topic, lang = 'pt', index) {
  const l = getLang(lang);
  const nudge =
    l === 'pt'
      ? 'Quer trocar ideia? Digite: open linkedin'
      : 'Want to chat? Run: open linkedin';

  if (!topic || !topic.trim()) {
    const selectedTopic = pickEntry(TALK_TOPICS, index);
    const quote = pickEntry(TALK_ENTRIES[l][selectedTopic], index);
    const hint =
      l === 'pt'
        ? `Tópicos disponíveis: ${TALK_TOPICS.join(', ')}`
        : `Available topics: ${TALK_TOPICS.join(', ')}`;
    return { status: 'info', output: `${quote}\n${hint}\n${nudge}` };
  }

  const key = topic.trim().toLowerCase();
  if (!TALK_TOPICS.includes(key)) {
    return {
      status: 'error',
      output:
        l === 'pt'
          ? `talk: tópico desconhecido '${key}'. Tente: ${TALK_TOPICS.join(', ')}`
          : `talk: unknown topic '${key}'. Try: ${TALK_TOPICS.join(', ')}`
    };
  }

  return {
    status: 'info',
    output: `${pickEntry(TALK_ENTRIES[l][key], index)}\n${nudge}`
  };
}

const IDEAS = {
  pt: [
    'CLI em Node/Bash que transforma incidentes resolvidos em notas estruturadas no Obsidian automaticamente.',
    'Monitor de status estilo terminal que verifica APIs locais, DNS e latência em um único dashboard ASCII.',
    'Bot de triagem que extrai payloads JSON quebrados de logs de suporte e sugere diffs válidos na hora.',
    'Mini motor de busca semântica local para arquivos Markdown usando embeddings leves.',
    'Simulador interativo de post-mortem para treinar comunicação técnica sob pressão em incidentes P1.'
  ],
  en: [
    'A Node/Bash CLI that turns resolved support incidents into structured Obsidian post-mortem notes.',
    'A terminal-first status monitor checking local services, DNS, and latency in one compact ASCII board.',
    'A triage helper that extracts malformed JSON payloads from support logs and highlights exact schema diffs.',
    'A lightweight local semantic search index over Markdown notes for fast AI-agent retrieval.',
    'An interactive post-mortem simulator to practice calm technical communication under P1 pressure.'
  ]
};

export function getIdeaOutput(lang = 'pt', index) {
  const l = getLang(lang);
  const idea = pickEntry(IDEAS[l], index);
  const prefix = l === 'pt' ? '[ideia de lab]' : '[lab idea]';
  return `${prefix} ${idea}`;
}

export const INCIDENT_STEPS = {
  pt: [
    {
      title: 'Etapa 1/3 — Triagem de Sinal e Escopo',
      alert: 'ALERTA [P1]: Falhas na entrega de webhooks subiram 42% no cluster EU-01.',
      prompt: 'Clientes enterprise relatam timeouts intermitentes há 12 minutos. Qual é seu primeiro passo?',
      options: [
        {
          label: 'Verificar métricas de erro por endpoint, status HTTP e deploys recentes no EU-01',
          optimal: true,
          reaction: 'Boa chamada: os gráficos mostram pico de HTTP 429 e timeouts logo após o deploy do worker de retry.'
        },
        {
          label: 'Reiniciar todos os workers do EU-01 imediatamente sem checar os logs',
          optimal: false,
          reaction: 'O restart derrubou conexões ativas e apagou parte do estado em memória, atrasando o diagnóstico.'
        },
        {
          label: 'Pedir para os clientes aguardarem 24h para ver se o tráfego normaliza',
          optimal: false,
          reaction: 'A fila continuou crescendo e o SLA de clientes críticos entrou em risco.'
        }
      ]
    },
    {
      title: 'Etapa 2/3 — Isolamento da Causa Raiz',
      alert: 'LOG TRACE: `RetryWorker` disparando rajadas sincronizadas sem jitter no backoff.',
      prompt: 'Você encontrou o commit suspeito no serviço Ruby on Rails. Como confirmar com segurança?',
      options: [
        {
          label: 'Reproduzir o cálculo de backoff em console isolado e comparar o diff do commit',
          optimal: true,
          reaction: 'Confirmado! O fator de jitter foi zerado por um fallback de env var ausente, criando um thundering herd.'
        },
        {
          label: 'Alterar o timeout global em produção direto no banco de dados',
          optimal: false,
          reaction: 'Mudar limites globais mascara o bug de retry e aumenta a pressão nos bancos downstream.'
        },
        {
          label: 'Escalar para o time de Produto sem incluir o stack trace ou commit',
          optimal: false,
          reaction: 'Sem o isolamento no código, a engenharia perdeu tempo refazendo a mesma investigação.'
        }
      ]
    },
    {
      title: 'Etapa 3/3 — Mitigação e Comunicação',
      alert: 'STATUS: Causa raiz confirmada. Backlog atual: 18.400 eventos aguardando reenvio.',
      prompt: 'Como estabilizar a fila e conduzir a comunicação de Tier 3?',
      options: [
        {
          label: 'Aplicar rollback do worker, drenar a fila com rate limit gradual e enviar update transparente aos clientes',
          optimal: true,
          reaction: 'Backlog drenado sem perda de eventos, taxa de entrega voltou a 99,98% e clientes elogiaram a clareza.'
        },
        {
          label: 'Descartar os 18.400 eventos da fila para zerar os alertas rápido',
          optimal: false,
          reaction: 'Os alertas sumiram, mas eventos críticos de clientes foram perdidos permanentemente.'
        },
        {
          label: 'Silenciar os alertas do PagerDuty até o fim do expediente',
          optimal: false,
          reaction: 'O backlog dobrou em 10 minutos e o incidente escalou para a liderança.'
        }
      ],
      summary:
        'Post-mortem concluído: bug de jitter no RetryWorker isolado via logs e diff, mitigado com rollback + drenagem controlada e comunicado com transparência.'
    }
  ],
  en: [
    {
      title: 'Step 1/3 — Signal & Scope Triage',
      alert: 'ALERT [P1]: Webhook delivery failures spiked 42% on the EU-01 cluster.',
      prompt: 'Enterprise workspaces have seen intermittent timeouts for 12 minutes. What is your first move?',
      options: [
        {
          label: 'Correlate error rates by HTTP status, region, and recent EU-01 deploys',
          optimal: true,
          reaction: 'Sharp triage: metrics pinpoint a surge in HTTP 429s and timeouts right after a retry-worker deploy.'
        },
        {
          label: 'Restart every worker in EU-01 immediately before checking logs',
          optimal: false,
          reaction: 'A blind restart dropped in-flight connections and wiped transient telemetry, slowing root-cause isolation.'
        },
        {
          label: 'Ask affected customers to wait 24 hours to see if traffic normalizes',
          optimal: false,
          reaction: 'Queue depth kept climbing and critical enterprise SLAs breached.'
        }
      ]
    },
    {
      title: 'Step 2/3 — Root Cause Isolation',
      alert: 'LOG TRACE: `RetryWorker` firing synchronized retry bursts with zero backoff jitter.',
      prompt: 'You spotted a suspect commit in the Ruby on Rails worker. How do you verify safely?',
      options: [
        {
          label: 'Verify the backoff math in an isolated console and inspect the commit diff',
          optimal: true,
          reaction: 'Confirmed! A missing env fallback zeroed out the jitter factor, triggering a thundering herd.'
        },
        {
          label: 'Bump global production timeouts directly in the database',
          optimal: false,
          reaction: 'Higher timeouts hide the retry bug while starving downstream connection pools.'
        },
        {
          label: 'Escalate straight to Product without sharing logs or the suspect diff',
          optimal: false,
          reaction: 'Without code-level context, engineering had to repeat the exact same investigation.'
        }
      ]
    },
    {
      title: 'Step 3/3 — Mitigation & Customer Comms',
      alert: 'STATUS: Root cause confirmed. Queue backlog: 18,400 events awaiting delivery.',
      prompt: 'How do you stabilize the queue and close the loop as Tier 3 Support?',
      options: [
        {
          label: 'Roll back the worker change, drain the backlog with rate limiting, and post a clear customer update',
          optimal: true,
          reaction: 'Backlog drained with zero dropped events, delivery recovered to 99.98%, and stakeholders stayed informed.'
        },
        {
          label: 'Purge all 18,400 queued events to make the error dashboard green',
          optimal: false,
          reaction: 'Dashboards turned green, but customers permanently lost transactional webhook events.'
        },
        {
          label: 'Mute PagerDuty alerts until end of shift',
          optimal: false,
          reaction: 'Queue latency doubled within 10 minutes and triggered an executive escalation.'
        }
      ],
      summary:
        'Post-mortem complete: missing RetryWorker jitter isolated via telemetry and diff, mitigated via rollback + controlled queue drain, and communicated transparently.'
    }
  ]
};
