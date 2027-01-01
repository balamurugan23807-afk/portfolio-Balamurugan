import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { usePhysics } from '../context/PhysicsContext';
import { LivingStageId, useLivingCurrent } from '../context/LivingCurrentContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenResume: () => void;
  onReplayIntro: () => void;
}

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  keywords: string;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onOpenResume,
  onReplayIntro,
}) => {
  const [query, setQuery] = useState('');
  const { isLight, toggleTheme } = useTheme();
  const { prefersReducedMotion } = usePhysics();
  const { jumpToStage } = useLivingCurrent();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  const jumpTo = (id: LivingStageId) => {
    onClose();
    jumpToStage(id);
  };

  const actions: PaletteAction[] = [
    {
      id: 'nav-story',
      label: 'Go to Beyond the Code.',
      group: 'Sections',
      keywords: 'about story bio summary',
      run: () => jumpTo('story'),
    },
    {
      id: 'nav-experience',
      label: 'Go to Industry Internships',
      group: 'Sections',
      keywords: 'internships experience r2c zeboto neelavath',
      run: () => jumpTo('experience'),
    },
    {
      id: 'nav-projects',
      label: 'Go to Flagship Projects (QueryMind, n8n, Flask)',
      group: 'Sections',
      keywords: 'projects querymind n8n study planner flask iot sign language',
      run: () => jumpTo('projects'),
    },
    {
      id: 'nav-skills',
      label: 'Go to 3D Connecting Skills Network',
      group: 'Sections',
      keywords: 'skills java python sql n8n flask tkinter',
      run: () => jumpTo('skills'),
    },
    {
      id: 'nav-leadership',
      label: 'Go to Leadership & Workshops',
      group: 'Sections',
      keywords: 'leadership vscode linkedin cybersecurity workshop',
      run: () => jumpTo('leadership'),
    },
    {
      id: 'nav-vault',
      label: 'Go to Certificate Inspection Vault',
      group: 'Sections',
      keywords: 'certificates nptel infosys anthropic gdg',
      run: () => jumpTo('vault'),
    },
    {
      id: 'nav-connect',
      label: "Go to Let's Connect",
      group: 'Sections',
      keywords: 'connect email contact github linkedin resume',
      run: () => jumpTo('connect'),
    },
    {
      id: 'open-resume',
      label: 'Open Resume.pdf Preview',
      group: 'Actions',
      keywords: 'resume pdf cv download',
      run: () => {
        onClose();
        onOpenResume();
      },
    },
    {
      id: 'open-github',
      label: 'Open GitHub Profile',
      group: 'Links',
      keywords: 'github code repositories',
      run: () => {
        onClose();
        window.open(PROFILE.githubUrl, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'open-linkedin',
      label: 'Open LinkedIn Profile',
      group: 'Links',
      keywords: 'linkedin profile network',
      run: () => {
        onClose();
        window.open(PROFILE.linkedinUrl, '_blank', 'noopener,noreferrer');
      },
    },
    {
      id: 'replay-intro',
      label: 'Replay Swarm Opening Sequence',
      group: 'Experience',
      keywords: 'replay intro swarm animation restart',
      run: () => {
        onClose();
        onReplayIntro();
      },
    },
    {
      id: 'toggle-theme',
      label: isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode',
      group: 'Appearance',
      keywords: 'theme light dark mode',
      run: () => {
        toggleTheme();
        onClose();
      },
    },
  ];

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(normalized) ||
          a.keywords.includes(normalized)
      )
    : actions;

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation palette"
          data-testid="command-palette"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-sm"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 1, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.985, y: -4 }}
            transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, open resume, or switch theme..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close palette"
                className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto overscroll-contain p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-xs text-[var(--text-secondary)]">
                  No matching items found.
                </div>
              ) : (
                filtered.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    onClick={action.run}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-inset)] active:scale-[0.99]"
                  >
                    <span className="flex items-center gap-2.5">
                      {action.id === 'open-resume' ? (
                        <FileText className="h-4 w-4 text-[var(--accent-emerald)]" />
                      ) : action.id === 'open-github' ? (
                        <Github className="h-4 w-4 text-[var(--text-primary)]" />
                      ) : action.id === 'open-linkedin' ? (
                        <Linkedin className="h-4 w-4 text-[var(--accent-cobalt)]" />
                      ) : action.id === 'nav-connect' ? (
                        <Mail className="h-4 w-4 text-[var(--accent-amber)]" />
                      ) : action.id === 'replay-intro' ? (
                        <Sparkles className="h-4 w-4 text-[var(--accent-emerald)]" />
                      ) : action.id === 'toggle-theme' ? (
                        isLight ? (
                          <Moon className="h-4 w-4 text-[var(--accent-violet)]" />
                        ) : (
                          <Sun className="h-4 w-4 text-[var(--accent-amber)]" />
                        )
                      ) : (
                        <ArrowRight className="h-4 w-4 text-[var(--text-secondary)]" />
                      )}
                      <span>{action.label}</span>
                    </span>
                    <span className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                      {action.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
