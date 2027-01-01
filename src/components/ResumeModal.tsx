import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ExpressiveButton } from './ExpressiveButton';
import { EMPHASIZED_TRANSITION, LAYOUT_TRANSITION } from '../lib/motion';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={EMPHASIZED_TRANSITION}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          data-testid="resume-modal"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={LAYOUT_TRANSITION}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88dvh] w-full max-w-4xl flex-col overflow-hidden overscroll-contain rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3
                    id="resume-modal-title"
                    className="font-mono text-sm font-semibold text-[var(--text-primary)]"
                  >
                    BALAMURUGAN_S_RESUME.PDF
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {PROFILE.resumeUrl} • VERIFIED DOCUMENT
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ExpressiveButton
                  href={PROFILE.resumeUrl}
                  download="Balamurugan_S_Resume.pdf"
                  variant="primary"
                  size="sm"
                  className="font-mono"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </ExpressiveButton>

                <ExpressiveButton
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="tonal"
                  size="sm"
                  className="font-mono"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">New Tab</span>
                </ExpressiveButton>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume modal"
                  data-testid="close-resume-modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Preview */}
            <div className="flex-1 bg-[var(--bg-inset)] p-2 sm:p-4">
              <iframe
                src={`${PROFILE.resumeUrl}#toolbar=1&navpanes=0`}
                title="Balamurugan S Resume PDF"
                className="h-full w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
