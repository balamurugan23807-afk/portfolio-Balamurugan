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
      text: `Verified archive holds ${CERTIFICATES.length} credentials, highlighted by 1st Rank Holder in B.E. CSE (9.33 CGPA, 17th Annual Day), NPTEL Elite Cloud Computing (84%), Project Expo NOVA-2K26 (QueryMind), and Infosys Springboard Java Fundamentals.`,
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
    text: "I can help you explore Balamurugan's projects, verified skills, 3 internships, 11 certificates, education (9.22 CGPA • 1st Rank), or resume & contact links. Try one of the quick buttons below!",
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

  const speakLine = (text: string, modeIsLight = isLight) => {
    speakUtterance(text, modeIsLight, false);
  };

  // Celebrate Light <-> Dark theme shifts concisely
  useEffect(() => {
    if (prevThemeRef.current === isLight) return;
    prevThemeRef.current = isLight;
    if (minimized) return;
    flashBubble(
      isLight ? 'Light mode • Luo Feng ready.' : 'Dark mode • Babata ready.',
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

  const flashBubble = (text: string, ms = 4200) => {
    setCustomBubble(text);
    setBubbleDismissed(false);
    setPeeking(true);
    setBurstId((b) => b + 1);
    if (customBubbleTimerRef.current) window.clearTimeout(customBubbleTimerRef.current);
    customBubbleTimerRef.current = window.setTimeout(() => {
      setCustomBubble(null);
      setPeeking(false);
      setBubbleDismissed(true);
    }, ms);
  };

  const toggleMinimized = (next: boolean) => {
    setMinimized(next);
    if (next) {
      setOpen(false);
    } else {
      flashBubble(
        isLight
          ? 'Guide restored — happy exploring.'
          : 'Back online — ready to guide.'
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

  // Context-aware cursor guidance: point out each key card/CTA cleanly ONCE (never repeats)
  const seenHintsRef = useRef<Set<string>>(new Set());
  const seenStagesRef = useRef<Set<LivingStageId>>(new Set());
  const lastHintTimeRef = useRef<number>(0);

  useEffect(() => {
    if (open || minimized || prefersReducedMotion) return;

    const resolveHint = (el: HTMLElement): { key: string; light: string; dark: string } | null => {
      const container = el.closest(
        'article, section, a, button, [role="button"], [data-cursor-hint]'
      ) as HTMLElement | null;
      if (!container) return null;
      if (container.closest('[data-testid="portfolio-bot-trigger"], [data-testid="portfolio-bot-drawer"]')) {
        return null;
      }

      const txt = (container.textContent || '').toLowerCase();
      const aria = (container.getAttribute('aria-label') || '').toLowerCase();

      if (aria.includes('portrait') || txt.includes('a thought in depth')) {
        return {
          key: 'portrait',
          light: 'Click portrait to view the philosophy quote.',
          dark: 'Click portrait to reveal the depth quote.',
        };
      }
      if (txt.includes('download resume')) {
        return {
          key: 'resume',
          light: 'Opens the 1-page resume preview & PDF download.',
          dark: 'Opens the verified 1-page resume preview.',
        };
      }
      if (txt.includes('querymind') || txt.includes('explain')) {
        return {
          key: 'querymind',
          light: "Toggle 'After Index': EXPLAIN drops 142ms → 1.8ms.",
          dark: "Toggle 'After Index' to compare 142ms vs 1.8ms.",
        };
      }
      if (txt.includes('study planner') || txt.includes('simulate prompt')) {
        return {
          key: 'planner',
          light: "Click 'Simulate Prompt → Schedule' to run the flow.",
          dark: "Click 'Simulate Prompt → Schedule' to test n8n.",
        };
      }
      if (txt.includes('career path generator') || txt.includes('pathforge') || txt.includes('live demo')) {
        return {
          key: 'pathforge',
          light: 'PathForge opens live on Netlify.',
          dark: 'Live Netlify deployment available for PathForge.',
        };
      }
      if (txt.includes('sign language')) {
        return {
          key: 'sign',
          light: 'Python, MediaPipe & CVZone 21-point hand tracking.',
          dark: '21-landmark real-time recognition via MediaPipe.',
        };
      }
      if (txt.includes('smart farming') || txt.includes('esp32')) {
        return {
          key: 'iot',
          light: 'ESP32, DHT11 sensors with Blynk & Telegram alerts.',
          dark: 'ESP32 telemetry paired with Blynk & Telegram alerts.',
        };
      }
      if (container.closest('#skills') && (el.tagName === 'CANVAS' || txt.includes('astrolabe'))) {
        return {
          key: 'astrolabe',
          light: 'Drag the Astrolabe rings or select a skill pill.',
          dark: 'Rotate the 3D Astrolabe or filter by skill.',
        };
      }
      if (container.closest('#experience')) {
        return {
          key: 'experience',
          light: '3 verified internships: R2C, Zeboto & Neelavath.',
          dark: 'R2C Academy, Zeboto & Neelavath internships.',
        };
      }
      if (container.closest('#leadership')) {
        return {
          key: 'leadership',
          light: 'Led 3 workshops: VS Code, LinkedIn & Security.',
          dark: '3 campus technical workshops facilitated.',
        };
      }
      if (container.closest('#vault') && (txt.includes('nptel') || txt.includes('certificate') || txt.includes('rank'))) {
        return {
          key: 'vault-nptel',
          light: '11 verified certificates — includes 1st Rank (9.33 CGPA).',
          dark: '11 verified records — 1st Rank & NPTEL Cloud (84%).',
        };
      }
      return null;
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const hint = resolveHint(target);
      if (!hint) return;
      // Stop repeating once a card/section tip has been shown once
      if (seenHintsRef.current.has(hint.key)) return;
      const now = Date.now();
      if (now - lastHintTimeRef.current < 2600) return;
      seenHintsRef.current.add(hint.key);
      lastHintTimeRef.current = now;
      const msg = isLight ? hint.light : hint.dark;
      flashBubble(msg, 4600);
      speakLine(msg);
    };

    document.addEventListener('mouseover', onOver, { passive: true });
    return () => document.removeEventListener('mouseover', onOver);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLight, open, minimized, prefersReducedMotion]);

  // Smooth spring-damped playful roaming & banking as you scroll
  const rawFloatY = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : Math.sin(y * 0.008) * 24
  );
  const rawDriftX = useTransform(scrollY, (y) =>
    prefersReducedMotion ? 0 : Math.cos(y * 0.006) * 8
  );
  const botFloatY = useSpring(rawFloatY, { stiffness: 160, damping: 24 });
  const botDriftX = useSpring(rawDriftX, { stiffness: 160, damping: 24 });

  const botName = isLight ? 'Luo Feng' : 'Babata';
  const botRole = isLight ? 'Light Guide • Balamurugan S' : 'Dark Guide • Balamurugan S';

  // Ultra-concise, strictly grounded pointers mapped to each section (zero clutter, zero lag)
  const SECTION_SLOGANS: Record<LivingStageId, string[]> = isLight
    ? {
        top: [
          'B.E. CSE • 9.22 CGPA',
          'Click portrait for the quote',
          '5 Projects • 3 Internships',
        ],
        story: [
          'Build • Explore • Improve',
          'Jai Shriram Engineering College',
        ],
        experience: [
          'R2C • Zeboto • Neelavath',
          '3 Engineering Internships',
        ],
        projects: [
          'QueryMind: 142ms → 1.8ms',
          'Live PathForge demo inside',
          'Try the n8n Study Planner',
        ],
        skills: [
          'Drag the 3D Astrolabe',
          'Java • Python • SQL • n8n • IoT',
        ],
        leadership: [
          '3 Student Workshops Led',
        ],
        vault: [
          '11 Verified Certificates',
          '1st Rank (9.33 CGPA) • NPTEL 84%',
        ],
        connect: [
          'Resume & Contact Ready',
        ],
      }
    : {
        top: [
          'Explore Projects or Resume',
          'Click portrait for the quote',
          '9.22 CGPA • CS Engineering',
        ],
        story: [
          'Build → Explore → Improve',
          "B.E. CSE '28 • Kaniyur",
        ],
        experience: [
          '3 Industry Internships',
          'R2C • Zeboto • Neelavath',
        ],
        projects: [
          'PathForge is live on Netlify',
          'QueryMind SQL Cost Optimizer',
          'Simulate the Study Planner Flow',
        ],
        skills: [
          'Spin the 3D Astrolabe',
          'Verified Stack • 5 Domains',
        ],
        leadership: [
          'Workshops & Mentorship',
        ],
        vault: [
          'Inspect All 11 Credentials',
          '1st Rank Holder • NPTEL 84%',
        ],
        connect: [
          'Email • GitHub • Resume PDF',
        ],
      };

  const stageSlogans = SECTION_SLOGANS[activeStage] ?? ['Tap to open guide'];
  const currentQuip = customBubble ?? stageSlogans[sloganIndex % stageSlogans.length];

  // Show each section greeting once when first reached, then auto-hide after 5.2s
  useEffect(() => {
    if (seenStagesRef.current.has(activeStage)) {
      setPeeking(true);
      const t = window.setTimeout(() => setPeeking(false), 1400);
      return () => window.clearTimeout(t);
    }
    seenStagesRef.current.add(activeStage);
    setBubbleDismissed(false);
    setSloganIndex(0);
    setPeeking(true);
    const line = (SECTION_SLOGANS[activeStage] ?? [])[0];
    if (line) speakLine(line);
    const stopPeek = window.setTimeout(() => setPeeking(false), 1800);
    const autoHide = window.setTimeout(() => setBubbleDismissed(true), 5200);
    return () => {
      window.clearTimeout(stopPeek);
      window.clearTimeout(autoHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStage]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const replyTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
  }, []);

  const speakUtterance = (text: string, modeIsLight: boolean, forceSpeak = false) => {
    if (!forceSpeak && !voiceOn) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text
        .replace(/[^\w\s.,!?'"’\-—/•→]/g, '')
        .replace(/[•→]/g, ', ')
        .trim();
      if (!clean) return;
      const u = new SpeechSynthesisUtterance(clean);
      const allVoices =
        voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
      const voices = allVoices.filter((v) => v.lang.startsWith('en'));

      // Chrome's "Google US English" is female; Microsoft David/Mark are male; Aria/Zira are female
      const femaleRe =
        /google uk english female|google us english|aria|jenny|ava|emma|sonia|libby|zira|hazel|samantha|victoria|karen|susan|female/i;
      const maleRe =
        /google uk english male|david|guy|ryan|mark|daniel|andrew|brian|christopher|eric|george|male/i;

      const picked = modeIsLight
        ? voices.find((v) => maleRe.test(v.name) && /natural|online|google/i.test(v.name)) ??
          voices.find((v) => maleRe.test(v.name)) ??
          voices.find((v) => !femaleRe.test(v.name))
        : voices.find((v) => femaleRe.test(v.name) && /natural|online|google/i.test(v.name)) ??
          voices.find((v) => femaleRe.test(v.name)) ??
          voices[1] ??
          voices[0];

      if (picked) u.voice = picked;
      u.rate = modeIsLight ? 0.96 : 1.02;
      u.pitch = modeIsLight ? 0.92 : 1.2;
      u.volume = 0.65;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore synthesis errors
    }
  };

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
        {/* Refined editorial speech card paired cleanly above the 3D figurine */}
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
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.95 }}
              transition={SPATIAL_SPRING}
              className={`group/bubble relative z-10 mb-2 hidden cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-left backdrop-blur-xl transition-colors active:scale-[0.97] sm:inline-flex ${
                isLight
                  ? 'border-emerald-500/25 bg-[#FAFBFD]/92 shadow-[0_8px_22px_-8px_rgba(5,150,105,0.16)] hover:border-emerald-500/50'
                  : 'border-cyan-400/25 bg-[#12161C]/90 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.2)] hover:border-cyan-400/50'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isLight ? 'bg-emerald-600' : 'bg-cyan-400'
                }`}
              />
              <span className="font-mono text-[10.5px] font-medium tracking-tight text-[var(--text-primary)]">
                {currentQuip}
              </span>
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
          whileHover={prefersReducedMotion ? undefined : { scale: 1.06, y: -2 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
          transition={SPATIAL_SPRING}
          className="group relative flex h-[74px] w-[70px] shrink-0 items-center justify-center overflow-hidden rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-emerald)] sm:h-[82px] sm:w-[76px]"
          style={{ contain: 'strict' }}
        >
          {open ? (
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-lg">
              <X className="h-4 w-4" />
            </span>
          ) : (
            <div className="relative h-full w-full shrink-0 overflow-hidden">
              <ActionFigure3D
                isLight={isLight}
                reducedMotion={prefersReducedMotion}
                hovered={hovered}
                peeking={peeking}
                sleepy={sleepy}
                burstId={burstId}
              />
            </div>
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
                    if (next) {
                      speakUtterance(
                        isLight ? 'Hi, I am Luo Feng.' : 'Hi! I am Babata.',
                        isLight,
                        true
                      );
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
