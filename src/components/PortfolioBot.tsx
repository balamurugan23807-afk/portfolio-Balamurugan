import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, EyeOff, RotateCcw, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import {
  EXPERIENCES,
  PROFILE,
  PROJECTS,
} from '../data/portfolioData';
import { CERTIFICATES } from './CertificateVault';
import { useLivingCurrent, LivingStageId } from '../context/LivingCurrentContext';
import { usePhysics } from '../context/PhysicsContext';
import { useTheme } from '../context/ThemeContext';
import { SPATIAL_SPRING } from '../lib/motion';
import { BrandMark } from './BrandMark';
import { ActionFigure3D } from './ActionFigure3D';

interface PortfolioBotProps {
  onOpenResume: () => void;
}

interface BotAction {
  label: string;
  stageId?: LivingStageId;
  href?: string;
  openResume?: boolean;
}

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  actions?: BotAction[];
}

const QUICK_PROMPTS = [
  'Top Projects',
  'Verified Skills',
  'Internships',
  'Certificates',
  'Live Demo',
  'Contact & Resume',
];

const WELCOME_MSG: ChatMessage = {
  id: 'welcome',
  role: 'bot',
  text: "Hi! I'm Balamurugan's portfolio guide. Ask me about his projects, verified skills, internships, certificates, or live demo — or tap a quick topic below.",
  actions: [
    { label: 'Explore Projects', stageId: 'projects' },
    { label: 'Open Resume', openResume: true },
  ],
};

function buildReply(input: string): Omit<ChatMessage, 'id' | 'role'> {
  const q = input.toLowerCase();

  if (q.includes('live') || q.includes('demo') || q.includes('pathforge') || q.includes('career')) {
    return {
      text: "The Career Path Generator (PathForge) is live on Netlify — it's a Python & Flask roadmap engine turning goals into sequenced learning milestones.",
      actions: [
        {
          label: 'Open Live Demo',
          href: 'https://shimmering-lily-07a5fb.netlify.app/',
        },
        {
          label: 'View Source',
          href: 'https://github.com/balamurugan23807-afk/career-roadmap-backend',
        },
      ],
    };
  }

  if (q.includes('querymind') || q.includes('sql') || q.includes('mysql') || q.includes('explain')) {
    return {
      text: 'QueryMind is a MySQL query cost optimizer & FinOps guardrail presented at Project Expo NOVA-2K26. It inspects EXPLAIN plans to flag full table scans and highlight composite index speedups (simulated 142ms → 1.8ms demo).',
      actions: [
        { label: 'Jump to Projects', stageId: 'projects' },
        { label: 'QueryMind Repo', href: 'https://github.com/balamurugan23807-afk/querymind-ci' },
      ],
    };
  }

  if (q.includes('planner') || q.includes('n8n') || q.includes('study') || q.includes('agent')) {
    return {
      text: 'The AI Study Planner Agent is an n8n workflow automation pipeline that converts natural-language study goals into structured, calendar-ready scheduling blocks.',
      actions: [
        { label: 'Try Flow Simulator', stageId: 'projects' },
        { label: 'Study Planner Repo', href: 'https://github.com/balamurugan23807-afk/study-planner-agent' },
      ],
    };
  }

  if (q.includes('sign') || q.includes('vision') || q.includes('mediapipe') || q.includes('cvzone')) {
    return {
      text: 'Sign Language Translator uses Python, MediaPipe, and CVZone for real-time 21-point webcam hand-gesture recognition to bridge everyday communication gaps.',
      actions: [{ label: 'Jump to Projects', stageId: 'projects' }],
    };
  }

  if (q.includes('farm') || q.includes('iot') || q.includes('esp32') || q.includes('blynk') || q.includes('telegram')) {
    return {
      text: 'Smart Farming IoT System pairs ESP32, DHT11, and soil moisture sensors with automated Blynk dashboards and instant Telegram threshold alerts.',
      actions: [{ label: 'Jump to Projects', stageId: 'projects' }],
    };
  }

  if (q.includes('project') || q.includes('build') || q.includes('work')) {
    const names = PROJECTS.map((p) => p.title).join(', ');
    return {
      text: `Balamurugan has 5 featured engineering projects: ${names}. Ask me about any specific one for details or links!`,
      actions: [
        { label: 'Jump to Projects', stageId: 'projects' },
        { label: 'Live PathForge Demo', href: 'https://shimmering-lily-07a5fb.netlify.app/' },
      ],
    };
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('language') || q.includes('tool')) {
    return {
      text: 'Verified resume stack: Java, Python, SQL, n8n, AI Prompting, Workflow Automation, API Integration, Computer Vision (MediaPipe, CVZone), IoT (ESP32, DHT11, Blynk, Telegram), Flask, Tkinter, Git, GitHub, Power BI, and VS Code.',
      actions: [{ label: 'Explore 3D Astrolabe', stageId: 'skills' }],
    };
  }

  if (q.includes('intern') || q.includes('experience') || q.includes('company') || q.includes('job')) {
    const summary = EXPERIENCES.map((e) => `${e.company} (${e.role})`).join(' • ');
    return {
      text: `Completed 3 industry internships: ${summary}.`,
      actions: [{ label: 'View Timeline', stageId: 'experience' }],
    };
  }

  if (q.includes('cert') || q.includes('nptel') || q.includes('score') || q.includes('credential') || q.includes('vault')) {
    return {
      text: `Verified archive holds ${CERTIFICATES.length} credentials, highlighted by NPTEL Elite Cloud Computing (84%), NPTEL Elite Software Testing (64%), Project Expo NOVA-2K26 (QueryMind), and Infosys Springboard Java Fundamentals.`,
      actions: [{ label: 'Open Certificate Vault', stageId: 'vault' }],
    };
  }

  if (q.includes('cgpa') || q.includes('college') || q.includes('education') || q.includes('degree') || q.includes('about') || q.includes('who')) {
    return {
      text: "Balamurugan S is a B.E. Computer Science & Engineering student at Jai Shriram Engineering College (Class of 2028) based in Kaniyur, Tamil Nadu, with a 9.22 CGPA.",
      actions: [
        { label: 'Read His Story', stageId: 'story' },
        { label: 'Open Resume', openResume: true },
      ],
    };
  }

  if (q.includes('lead') || q.includes('workshop') || q.includes('club')) {
    return {
      text: 'He led and facilitated 3 technical initiatives: VS Code Masterclass Coordinator (Tech Trends Club, Dept. of CSE), LinkedIn Makeover Coordinator, and 3-Day Cybersecurity Workshop Facilitator.',
      actions: [{ label: 'View Leadership', stageId: 'leadership' }],
    };
  }

  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('linkedin') || q.includes('github') || q.includes('resume')) {
    return {
      text: `You can reach Balamurugan directly at ${PROFILE.email}, connect on LinkedIn, inspect his code on GitHub, or view/download his resume PDF right here.`,
      actions: [
        { label: 'Open Resume', openResume: true },
        { label: "Let's Connect", stageId: 'connect' },
        { label: 'GitHub', href: PROFILE.githubUrl },
      ],
    };
  }

  return {
    text: "I can help you explore Balamurugan's projects, verified skills, 3 internships, 9 certificates, education (9.22 CGPA), or resume & contact links. Try one of the quick buttons below!",
    actions: [
      { label: 'Projects', stageId: 'projects' },
      { label: 'Skills', stageId: 'skills' },
      { label: 'Contact', stageId: 'connect' },
    ],
  };
}

export const PortfolioBot: React.FC<PortfolioBotProps> = ({ onOpenResume }) => {
  const { jumpToStage, activeStage } = useLivingCurrent();
  const { prefersReducedMotion } = usePhysics();
  const { isLight } = useTheme();
  const { scrollY } = useScroll();
  const [open, setOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [minimized, setMinimized] = useState(() => {
    try {
      return window.localStorage.getItem('portfolio_bot_minimized') === '1';
    } catch {
      return false;
    }
  });
  const [hovered, setHovered] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [burstId, setBurstId] = useState(0);
  const [sloganIndex, setSloganIndex] = useState(0);
  const [sleepy, setSleepy] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [customBubble, setCustomBubble] = useState<string | null>(null);
  const customBubbleTimerRef = useRef<number | null>(null);
  const prevThemeRef = useRef<boolean>(isLight);

  const speakLine = (text: string) => {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[^\w\s.,!?'"’\-—/]/g, '').trim();
      if (!clean) return;
      const u = new SpeechSynthesisUtterance(clean);
      u.rate = isLight ? 1.02 : 1.1;
      u.pitch = isLight ? 1.0 : 1.24;
      u.volume = 0.72;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore synthesis errors
    }
  };

  // Celebrate Light <-> Dark theme shifts with a spin-hop & theme line
  useEffect(() => {
    if (prevThemeRef.current === isLight) return;
    prevThemeRef.current = isLight;
    if (minimized) return;
    flashBubble(
      isLight ? 'Light armor online! ⚡' : 'Dark spirit online! ✦',
      2800
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLight, minimized]);

  // Gentle sleepy idle mode after 25s of inactivity; wakes on any motion
  useEffect(() => {
    if (prefersReducedMotion || open || minimized) {
      setSleepy(false);
      return;
    }
    let idleTimer = window.setTimeout(() => setSleepy(true), 25000);
    const wake = () => {
      setSleepy(false);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setSleepy(true), 25000);
    };
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('keydown', wake, { passive: true });
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('keydown', wake);
    };
  }, [prefersReducedMotion, open, minimized]);

  const flashBubble = (text: string, ms = 3600) => {
    setCustomBubble(text);
    setBubbleDismissed(false);
    setPeeking(true);
    setBurstId((b) => b + 1);
    if (customBubbleTimerRef.current) window.clearTimeout(customBubbleTimerRef.current);
    customBubbleTimerRef.current = window.setTimeout(() => {
      setCustomBubble(null);
      setPeeking(false);
    }, ms);
  };

  const toggleMinimized = (next: boolean) => {
    setMinimized(next);
    if (next) {
      setOpen(false);
    } else {
      flashBubble(
        isLight
          ? 'Thanks for bringing me back! ⚡'
          : "I knew you wouldn't leave me off! ✦"
      );
    }
    try {
      window.localStorage.setItem('portfolio_bot_minimized', next ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    return () => {
      if (customBubbleTimerRef.current) window.clearTimeout(customBubbleTimerRef.current);
    };
  }, []);

  // Smooth spring-damped playful roaming & banking as you scroll
  const rawFloatY = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : Math.sin(y * 0.008) * 24
  );
  const rawDriftX = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : Math.cos(y * 0.006) * 8
  );
  const rawTilt = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : Math.sin(y * 0.009) * 9
  );
  const botFloatY = useSpring(rawFloatY, { stiffness: 160, damping: 24 });
  const botDriftX = useSpring(rawDriftX, { stiffness: 160, damping: 24 });
  const botTilt = useSpring(rawTilt, { stiffness: 180, damping: 22 });

  const botName = isLight ? 'Luo Feng' : 'Babata';
  const botRole = isLight ? 'Light Armor Companion' : 'Dark Spirit Companion';

  const SECTION_SLOGANS: Record<LivingStageId, string[]> = isLight
    ? {
        top: [
          'Hey! Welcome in — I’m Luo Feng.',
          'Pointing you to Projects ↙',
          'Build. Explore. Improve. ⚡',
        ],
        story: [
          'Stay curious, keep shipping!',
          'Every build teaches something new.',
          'Discipline beats luck.',
        ],
        experience: [
          '3 internships • Real systems',
          'Shipped beyond classrooms.',
          'Learn fast, build cleaner.',
        ],
        projects: [
          'QueryMind: 142ms → 1.8ms!',
          'Live PathForge demo inside ✨',
          'n8n • Vision • IoT • SQL',
        ],
        skills: [
          'Java • Python • SQL • AI',
          'Drag the 3D Astrolabe!',
          'Verified stack only.',
        ],
        leadership: [
          'Lift others as you climb ✨',
          '3 workshops led & taught.',
          'Share knowledge, grow twice.',
        ],
        vault: [
          'Proof over promises!',
          'NPTEL Elite Cloud: 84% 🏆',
          '9 verified credentials.',
        ],
        connect: [
          'Say hi or grab the Resume ↙',
          'Open for internships & collabs.',
          'Click me anytime to chat!',
        ],
      }
    : {
        top: [
          'Hey, traveler! ✦ I’m Babata.',
          'Tap Projects or chat with me ↙',
          'Never stop evolving.',
        ],
        story: [
          'Every bug teaches mastery.',
          'Curious minds ship faster.',
          'Stay hungry, stay humble.',
        ],
        experience: [
          'Battle-tested in 3 teams.',
          'Real teams, real code.',
          'Craft sharpened daily.',
        ],
        projects: [
          'QueryMind • n8n • Live demos',
          'SQL tuned: 142ms → 1.8ms!',
          'Try the live PathForge link!',
        ],
        skills: [
          'Spin the Astrolabe, warrior!',
          'Java • Python • SQL • IoT',
          'Zero hype, pure verified stack.',
        ],
        leadership: [
          'Guide, build, repeat.',
          'Led 3 student tech initiatives.',
          'Strong teams build bigger.',
        ],
        vault: [
          'Verified credentials only!',
          'NPTEL Elite Cloud: 84% ✦',
          '9 proofs in the vault.',
        ],
        connect: [
          'Open Resume or drop a message ↙',
          'Ready for the next quest.',
          'Let’s ship something epic!',
        ],
      };

  const stageSlogans = SECTION_SLOGANS[activeStage] ?? ['Tap me anytime!'];
  const currentQuip = customBubble ?? stageSlogans[sloganIndex % stageSlogans.length];

  // Playfully peek out whenever the user enters a new section
  useEffect(() => {
    setBubbleDismissed(false);
    setSloganIndex(0);
    setPeeking(true);
    const t = window.setTimeout(() => setPeeking(false), 1800);
    return () => window.clearTimeout(t);
  }, [activeStage]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [messages, typing, open, prefersReducedMotion]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  const sendQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => {
      const reply = buildReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          ...reply,
        },
      ]);
      setTyping(false);
    }, prefersReducedMotion ? 40 : 360);
  };

  const handleAction = (action: BotAction) => {
    if (action.openResume) {
      onOpenResume();
      setOpen(false);
      return;
    }
    if (action.stageId) {
      setOpen(false);
      window.setTimeout(() => {
        document.getElementById(action.stageId!)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        jumpToStage(action.stageId!);
      }, 90);
      return;
    }
    if (action.href) {
      window.open(action.href, '_blank', 'noopener,noreferrer');
    }
  };

  if (minimized) {
    return (
      <motion.button
        type="button"
        onClick={() => toggleMinimized(false)}
        aria-label={`Show ${botName} guide`}
        data-testid="portfolio-bot-restore"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPATIAL_SPRING}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
        className="fixed bottom-[max(5.85rem,calc(env(safe-area-inset-bottom)+5.25rem))] right-3 z-40 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline-strong)] bg-[var(--bg-surface)]/95 px-3 py-1.5 font-mono text-[10px] font-semibold text-[var(--text-primary)] shadow-md backdrop-blur-md transition-colors hover:border-[var(--accent-emerald-border)] sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-5"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
        <span>Guide</span>
      </motion.button>
    );
  }

  return (
    <>
      {/* Roaming Chibi Mini Action-Figure Companion */}
      <motion.div
        style={{ y: open ? 0 : botFloatY, x: open ? 0 : botDriftX }}
        className="fixed bottom-[max(5.85rem,calc(env(safe-area-inset-bottom)+5.25rem))] right-2.5 z-40 flex flex-col items-end sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-5"
      >
        {/* Anime-style compact dialogue pop-up box — click cycles slogans & triggers spin-hop */}
        <AnimatePresence mode="wait">
          {!open && !bubbleDismissed && (
            <motion.button
              key={`${activeStage}-${isLight ? 'l' : 'd'}-${sloganIndex}-${customBubble ? 'c' : 's'}`}
              type="button"
              onClick={() => {
                const nextIdx = (sloganIndex + 1) % stageSlogans.length;
                setCustomBubble(null);
                setSloganIndex(nextIdx);
                setBurstId((b) => b + 1);
                speakLine(stageSlogans[nextIdx]);
              }}
              aria-label="Next companion slogan"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.92 }}
              transition={SPATIAL_SPRING}
              className="relative z-10 mb-3 hidden max-w-[205px] cursor-pointer flex-col items-start rounded-xl border border-[var(--border-hairline-strong)] bg-[var(--bg-surface)]/95 px-2.5 py-1.5 text-left shadow-md backdrop-blur-md transition-colors hover:border-[var(--accent-emerald-border)] active:scale-[0.96] sm:inline-flex"
            >
              <span className="flex w-full items-center justify-between gap-2 font-mono text-[8.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent-emerald)]">
                <span>{botName}</span>
                <Sparkles className="h-2.5 w-2.5 shrink-0" />
              </span>
              <span className="mt-0.5 text-[10.5px] font-medium leading-snug text-[var(--text-primary)]">
                {currentQuip}
              </span>
              {/* Subtle anime speech pointer tail */}
              <span
                aria-hidden="true"
                className="absolute -bottom-[5px] right-7 h-2.5 w-2.5 rotate-45 border-b border-r border-[var(--border-hairline-strong)] bg-[var(--bg-surface)]"
              />
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          ref={triggerRef}
          type="button"
          onClick={() => {
            setBurstId((b) => b + 1);
            setBubbleDismissed(true);
            setOpen((o) => !o);
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-expanded={open}
          aria-label={open ? 'Close portfolio guide' : `Chat with ${botName}`}
          data-testid="portfolio-bot-trigger"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.08, y: -4 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
          transition={SPATIAL_SPRING}
          className="group relative flex h-[78px] w-[72px] items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-emerald)] sm:h-[88px] sm:w-[82px]"
        >
          {open ? (
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg">
              <X className="h-4 w-4" />
            </span>
          ) : (
            <motion.div style={{ rotate: botTilt }}>
              <ActionFigure3D
                isLight={isLight}
                reducedMotion={prefersReducedMotion}
                hovered={hovered}
                peeking={peeking}
                sleepy={sleepy}
                burstId={burstId}
              />
            </motion.div>
          )}
        </motion.button>
      </motion.div>

      {/* Interactive Chat Drawer */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.section
            key="portfolio-bot-drawer"
            role="dialog"
            aria-label="Balamurugan portfolio guide"
            data-testid="portfolio-bot-drawer"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
            transition={SPATIAL_SPRING}
            style={{ transformOrigin: '100% 100%' }}
            className="fixed bottom-[max(9.25rem,calc(env(safe-area-inset-bottom)+8.75rem))] right-4 z-50 flex max-h-[64dvh] w-[min(calc(100vw-2rem),360px)] flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline-strong)] bg-[var(--bg-surface)]/96 shadow-2xl backdrop-blur-xl sm:bottom-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:right-5 sm:max-h-[520px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-7 w-7 shrink-0" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-mono text-xs font-bold text-[var(--text-primary)]">
                      {botName}
                    </h2>
                    <Sparkles className="h-3 w-3 text-[var(--accent-emerald)]" />
                  </div>
                  <p className="font-mono text-[10px] text-[var(--text-secondary)]">
                    <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                    {botRole}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !voiceOn;
                    setVoiceOn(next);
                    if (next && 'speechSynthesis' in window) {
                      try {
                        window.speechSynthesis.cancel();
                        const u = new SpeechSynthesisUtterance(
                          isLight ? 'Hey! I am Luo Feng.' : 'Hey traveler! I am Babata.'
                        );
                        u.rate = isLight ? 1.02 : 1.1;
                        u.pitch = isLight ? 1.0 : 1.24;
                        u.volume = 0.72;
                        window.speechSynthesis.speak(u);
                      } catch {
                        // ignore
                      }
                    } else if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                    }
                  }}
                  aria-label={voiceOn ? 'Mute companion voice' : 'Enable companion voice'}
                  aria-pressed={voiceOn}
                  title={voiceOn ? 'Mute voice' : 'Enable voice'}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-inset)] ${
                    voiceOn ? 'text-[var(--accent-emerald)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {voiceOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => toggleMinimized(true)}
                  aria-label="Hide guide"
                  title="Tuck guide away"
                  data-testid="portfolio-bot-hide"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMessages([WELCOME_MSG])}
                  aria-label="Reset conversation"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  aria-label="Close guide"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-br-sm bg-[var(--accent-emerald)] font-medium text-[var(--accent-emerald-fg)]'
                        : 'rounded-bl-sm border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.actions.map((a) => (
                        <button
                          key={a.label}
                          type="button"
                          onClick={() => handleAction(a)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-cobalt-border)] bg-[var(--accent-cobalt-bg)] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--accent-cobalt)] transition-transform hover:brightness-95 active:scale-[0.96]"
                        >
                          <span>{a.label}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="flex items-center gap-1.5 px-1 font-mono text-[10px] text-[var(--text-secondary)]">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-emerald)]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-cobalt)] [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent-violet)] [animation-delay:240ms]" />
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--border-hairline)] px-3 py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuery(prompt)}
                  className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-emerald-border)] hover:text-[var(--text-primary)] active:scale-[0.96]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(input);
              }}
              className="flex items-center gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, resume..."
                className="flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={!input.trim()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-emerald)] text-[var(--accent-emerald-fg)] transition-transform hover:brightness-95 active:scale-[0.94] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
