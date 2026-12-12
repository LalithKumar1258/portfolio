import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { GlassButton } from './liquid-glass/glass-button';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lalith Kumar U Resume"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#030407]/80 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#090d16]/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold tracking-wide text-white">
              {PROFILE.name} — Resume
            </h2>
            <p className="font-mono text-[11px] tracking-[0.12em] text-white/60">
              {PROFILE.headline}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={PROFILE.links.resume}
              download="Lalith_Kumar_U_Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-xs tracking-wider text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF]"
            >
              <Download className="size-3.5" />
              <span>Download</span>
            </a>

            <GlassButton
              size="sm"
              material="clear"
              tint={0.28}
              onClick={onClose}
              aria-label="Close resume viewer"
              icon={<X className="size-4" />}
              iconPosition="start"
              className="font-mono text-xs tracking-wider text-white"
            >
              Close
            </GlassButton>
          </div>
        </div>

        <div className="relative flex-1 bg-white">
          <iframe
            src={`${PROFILE.links.resume}#view=FitH`}
            title="Lalith Kumar U Resume PDF"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
