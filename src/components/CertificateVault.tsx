import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ZeroGCard } from './ZeroGCard';
import { ExpressiveButton } from './ExpressiveButton';
import { AnimatedCounter } from './AnimatedCounter';
import { SectionHeader } from './SectionHeader';
import { SectionAmbient } from './MotionPrimitives';
import { EMPHASIZED_TRANSITION, LAYOUT_TRANSITION } from '../lib/motion';

export interface CertificateItem {
  id: string;
  index: string;
  title: string;
  issuer: string;
  metricOrDate: string;
  numericScore?: number;
  metricPrefix?: string;
  imagePath: string | null;
  featured: boolean;
  verificationId: string;
}

/**
 * Certificate ledger synced strictly with files verified in `public/certificates/`.
 */
export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'jsrec-first-rank',
    index: '01',
    title: '1st Rank Holder: B.E. CSE (II Year)',
    issuer: 'Jai Shriram Engineering College • 17th Annual Day',
    metricOrDate: '1ST RANK • 9.33 CGPA',
    imagePath: '/certificates/jsrec-first-rank.jpg',
    featured: true,
    verificationId: 'JSREC-2026-R1',
  },
  {
    id: 'nptel-cloud',
    index: '02',
    title: 'NPTEL Elite: Cloud Computing',
    issuer: 'NPTEL • IIT Kharagpur',
    metricOrDate: 'ELITE • 84%',
    metricPrefix: 'ELITE • ',
    numericScore: 84,
    imagePath: '/certificates/nptel-cloud.jpg',
    featured: true,
    verificationId: 'NPTEL-CC-84',
  },
  {
    id: 'nova-querymind',
    index: '03',
    title: 'Project Expo NOVA-2K26: QueryMind',
    issuer: 'Project Expo NOVA-2K26',
    metricOrDate: 'OCT 2026',
    imagePath: '/certificates/nova-querymind.jpg',
    featured: true,
    verificationId: 'NOVA-2K26-QM',
  },
  {
    id: 'nptel-testing',
    index: '04',
    title: 'NPTEL Elite: Software Testing',
    issuer: 'IIIT-B / IIT Madras',
    metricOrDate: 'OCT 2026 • 64%',
    metricPrefix: 'OCT 2026 • ',
    numericScore: 64,
    imagePath: '/certificates/nptel-testing.jpg',
    featured: false,
    verificationId: 'NPTEL-ST-64',
  },
  {
    id: 'jsrec-excellence-shield',
    index: '05',
    title: '1st Rank Academic Excellence Shield',
    issuer: 'Dept. of CSE • Jai Shriram Engineering College',
    metricOrDate: 'APR 2026',
    imagePath: '/certificates/jsrec-excellence-shield.jpg',
    featured: false,
    verificationId: '711224104009',
  },
  {
    id: 'infosys-java',
    index: '06',
    title: 'Java Programming Fundamentals',
    issuer: 'Infosys Springboard',
    metricOrDate: 'JUNE 2026',
    imagePath: '/certificates/infosys-java.jpg',
    featured: false,
    verificationId: 'INFY-JAVA-26',
  },
  {
    id: 'ai-fluency',
    index: '07',
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    metricOrDate: 'VERIFIED',
    imagePath: '/certificates/ai-fluency.jpg',
    featured: false,
    verificationId: 'ANTH-AIF-01',
  },
  {
    id: 'gdg-cloud',
    index: '08',
    title: 'Google Cloud Study Jams 2025',
    issuer: 'GDG on Campus',
    metricOrDate: '2025 COHORT',
    imagePath: '/certificates/gdg-cloud.jpg',
    featured: false,
    verificationId: 'GDG-GCSJ-25',
  },
  {
    id: 'claude-101',
    index: '09',
    title: 'Claude 101',
    issuer: 'Anthropic',
    metricOrDate: 'VERIFIED',
    imagePath: '/certificates/claude-101.jpg',
    featured: false,
    verificationId: 'ANTH-CL-101',
  },
  {
    id: 'hp-leadership',
    index: '10',
    title: 'Effective Leadership',
    issuer: 'HP LIFE',
    metricOrDate: 'FEB 2026',
    imagePath: '/certificates/hp-leadership.jpg',
    featured: false,
    verificationId: 'HPLIFE-EL-26',
  },
  {
    id: 'chatgpt-prompts',
    index: '11',
    title: 'Micro ChatGPT Prompts',
    issuer: 'FreeAcademy.ai',
    metricOrDate: 'JULY 2026',
    imagePath: '/certificates/chatgpt-prompts.jpg',
    featured: false,
    verificationId: 'FREEAC-CGP-26',
  },
];

const CertificateCard: React.FC<{
  cert: CertificateItem;
  idx: number;
  onSelect: (cert: CertificateItem) => void;
}> = ({ cert, idx, onSelect }) => (
  <ZeroGCard roleZone="violet" driftOffset={idx} interactive className="min-h-[212px]">
    <button
      type="button"
      onClick={() => onSelect(cert)}
      data-testid={`cert-card-${cert.id}`}
      className="group flex h-full min-h-[212px] w-full flex-col justify-between p-5 text-left active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[var(--accent-violet)]/40"
    >
      <div className="w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-[var(--accent-violet)]">
            #{cert.index}
          </span>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
              cert.numericScore
                ? 'border-[var(--accent-emerald-border)] bg-[var(--accent-emerald-bg)] text-[var(--accent-emerald)]'
                : 'border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] text-[var(--accent-violet)]'
            }`}
          >
            {typeof cert.numericScore === 'number' ? (
              <>
                {cert.metricPrefix}
                <AnimatedCounter value={cert.numericScore} suffix="%" />
              </>
            ) : (
              cert.metricOrDate
            )}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-[var(--text-primary)]">
          {cert.title}
        </h3>
        <p className="mt-1.5 truncate text-xs text-[var(--text-secondary)]">{cert.issuer}</p>
      </div>

      <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px]">
        <span className="text-[var(--text-secondary)]">{cert.verificationId}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-violet)]">
          Inspect Proof ↗
        </span>
      </div>
    </button>
  </ZeroGCard>
);

export const CertificateVault: React.FC = () => {
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const featuredCerts = CERTIFICATES.filter((c) => c.featured);
  const archiveCerts = CERTIFICATES.filter((c) => !c.featured);

  const openModal = (cert: CertificateItem) => {
    setSelectedCert(cert);
    setZoomed(false);
    setImgLoaded(false);
    setImgError(false);
  };

  const closeModal = () => {
    setSelectedCert(null);
    setZoomed(false);
    setImgLoaded(false);
    setImgError(false);
  };

  const stepModal = (dir: -1 | 1) => {
    if (!selectedCert) return;
    const idx = CERTIFICATES.findIndex((c) => c.id === selectedCert.id);
    if (idx === -1) return;
    const nextIdx = (idx + dir + CERTIFICATES.length) % CERTIFICATES.length;
    openModal(CERTIFICATES[nextIdx]);
  };

  useEffect(() => {
    if (!selectedCert) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowRight') {
        stepModal(1);
      } else if (e.key === 'ArrowLeft') {
        stepModal(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [selectedCert]);

  const hasRenderableImage = Boolean(selectedCert?.imagePath) && !imgError;

  return (
    <section
      id="vault"
      className="relative overflow-hidden border-b border-[var(--border-hairline)] py-16 sm:py-20"
    >
      <SectionAmbient variant="violet" />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Credential & Certificate Inspection Vault"
          title="Verified Technical Credentials"
          subtitle="METADATA INDEX • CLICK ANY RECORD TO INSPECT PROOF"
          roleZone="violet"
        />

        {/* Featured 3-Column Row (Always Stationary — Zero Jitter on Archive Expand/Collapse) */}
        <div className="grid grid-cols-1 auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredCerts.map((cert, idx) => (
            <CertificateCard
              key={cert.id}
              cert={cert}
              idx={idx}
              onSelect={openModal}
            />
          ))}
        </div>

        {/* Smoothly Collapsible Full Archive Drawer (height + opacity + subtle scale) */}
        <AnimatePresence initial={false}>
          {archiveExpanded && (
            <motion.div
              key="cert-archive-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
              className="overflow-hidden"
            >
              <motion.div
                initial={{ y: -8, scale: 0.99 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: -8, scale: 0.99 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="mt-5 grid grid-cols-1 auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3"
              >
                {archiveCerts.map((cert, idx) => (
                  <CertificateCard
                    key={cert.id}
                    cert={cert}
                    idx={featuredCerts.length + idx}
                    onSelect={openModal}
                  />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Archive Drawer Toggle */}
        <div className="mt-8 flex justify-center">
          <ExpressiveButton
            onClick={() => setArchiveExpanded((prev) => !prev)}
            variant="tonal"
            testId="toggle-cert-archive"
            className="font-mono text-xs"
          >
            <Award className="h-4 w-4 text-[var(--accent-violet)]" />
            <span>
              {archiveExpanded
                ? `Collapse Archive (Showing ${CERTIFICATES.length})`
                : `View Full Archive (${CERTIFICATES.length})`}
            </span>
            {archiveExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </ExpressiveButton>
        </div>
      </div>

      {/* Inspection Lightbox Modal (portaled above Navbar, CommandDock & Companion) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={EMPHASIZED_TRANSITION}
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-cert-title"
            data-testid="cert-lightbox-modal"
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={LAYOUT_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden overscroll-contain rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent-violet)]">
                      CREDENTIAL #{selectedCert.index}
                    </span>
                    <span>•</span>
                    <span>{selectedCert.verificationId}</span>
                    <span>•</span>
                    <span>{selectedCert.metricOrDate}</span>
                  </div>
                  <h3
                    id="lightbox-cert-title"
                    className="mt-1 text-base font-semibold text-[var(--text-primary)] sm:text-lg"
                  >
                    {selectedCert.title} —{' '}
                    <span className="font-normal text-[var(--text-secondary)]">
                      {selectedCert.issuer}
                    </span>
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepModal(-1)}
                    aria-label="Previous certificate"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepModal(1)}
                    aria-label="Next certificate"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>

                  {hasRenderableImage && (
                    <ExpressiveButton
                      onClick={() => setZoomed((z) => !z)}
                      ariaLabel={zoomed ? 'Zoom out certificate' : 'Zoom in certificate'}
                      variant="tonal"
                      size="sm"
                      className="font-mono"
                    >
                      {zoomed ? (
                        <>
                          <ZoomOut className="h-3.5 w-3.5" />
                          <span>100%</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-3.5 w-3.5" />
                          <span>Zoom</span>
                        </>
                      )}
                    </ExpressiveButton>
                  )}

                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close inspection modal"
                    data-testid="close-cert-modal"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Animated Modal Content Switch & Viewport */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedCert.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={EMPHASIZED_TRANSITION}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {/* Modal Viewport with Loading Skeleton & object-contain framing */}
                  <div className="relative flex-1 overflow-auto bg-[var(--bg-inset)] p-4 sm:p-6">
                    {!hasRenderableImage ? (
                      <div
                        data-testid="cert-pending-card"
                        className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center shadow-[var(--shadow-card)]"
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] text-[var(--accent-violet)]">
                          <BadgeCheck className="h-6 w-6" />
                        </div>
                        <span className="mt-4 rounded-full border border-[var(--accent-violet-border)] bg-[var(--accent-violet-bg)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--accent-violet)]">
                          Verified Credential (Image Pending)
                        </span>
                        <h4 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                          {selectedCert.title}
                        </h4>
                        <div className="mt-5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5 text-left font-mono text-xs text-[var(--text-secondary)]">
                          <div>ISSUER: {selectedCert.issuer}</div>
                          <div className="mt-1">RECORD: {selectedCert.metricOrDate}</div>
                          <div className="mt-1">REF_ID: {selectedCert.verificationId}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative flex min-h-[320px] items-center justify-center">
                        {!imgLoaded && (
                          <div
                            aria-label="Loading certificate proof"
                            data-testid="cert-image-skeleton"
                            className="absolute inset-0 mx-auto flex max-w-2xl animate-pulse flex-col items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                          >
                            <div className="h-3 w-36 rounded bg-[var(--bg-pill-track)]" />
                            <div className="mt-3 h-2.5 w-24 rounded bg-[var(--bg-pill-track)]" />
                          </div>
                        )}
                        <motion.img
                          src={selectedCert.imagePath!}
                          alt={`${selectedCert.title} issued by ${selectedCert.issuer}`}
                          onLoad={() => setImgLoaded(true)}
                          onError={() => {
                            setImgError(true);
                            setImgLoaded(true);
                          }}
                          animate={{ scale: zoomed ? 1.25 : 1 }}
                          transition={LAYOUT_TRANSITION}
                          className={`rounded-xl border border-[var(--border-hairline)] object-contain shadow-[var(--shadow-card)] transition-opacity duration-300 ${
                            imgLoaded ? 'opacity-100' : 'opacity-0'
                          } ${
                            zoomed
                              ? 'max-h-none max-w-none cursor-zoom-out'
                              : 'max-h-[68vh] max-w-full cursor-zoom-in'
                          }`}
                          onClick={() => setZoomed((z) => !z)}
                        />
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] px-5 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                    <span>
                      {selectedCert.imagePath
                        ? `SOURCE: ${selectedCert.imagePath}`
                        : 'STATUS: VERIFIED CREDENTIAL'}
                    </span>
                    {hasRenderableImage && selectedCert.imagePath && (
                      <a
                        href={selectedCert.imagePath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-violet)]"
                      >
                        <span>Open Original File</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
