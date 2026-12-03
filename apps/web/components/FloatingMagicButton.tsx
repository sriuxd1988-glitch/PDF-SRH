'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, ArrowRight, FileArchive, Layers, Scissors, FileText, PenTool, Sparkles } from 'lucide-react';

interface MagicAction {
  label: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

const MAGIC_ACTIONS: MagicAction[] = [
  {
    label: 'Compress PDF',
    description: 'Shrink file size while preserving quality',
    href: '/tools/compress',
    icon: <FileArchive className="w-4 h-4 text-[#864FFE]" />,
  },
  {
    label: 'Merge PDF',
    description: 'Combine multiple PDFs into one document',
    href: '/tools/merge',
    icon: <Layers className="w-4 h-4 text-[#864FFE]" />,
  },
  {
    label: 'Split PDF',
    description: 'Extract pages or split into separate files',
    href: '/tools/split',
    icon: <Scissors className="w-4 h-4 text-[#864FFE]" />,
  },
  {
    label: 'PDF to Word',
    description: 'Convert PDF pages into editable DOCX',
    href: '/tools/pdf-to-word',
    icon: <FileText className="w-4 h-4 text-[#864FFE]" />,
  },
  {
    label: 'Sign PDF',
    description: 'Add your digital or drawn signature',
    href: '/tools/esign',
    icon: <PenTool className="w-4 h-4 text-[#864FFE]" />,
  },
  {
    label: 'Interactive Studio',
    description: 'Step-by-step guided PDF pipeline',
    href: '/intro',
    icon: <Sparkles className="w-4 h-4 text-[#864FFE]" />,
  },
];

function MagicWandIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top-left 4-point sparkle */}
      <path
        d="M27 8C27 14 24 17 18 17C24 17 27 20 27 26C27 20 30 17 36 17C30 17 27 14 27 8Z"
        fill="currentColor"
      />
      {/* Top-right 4-point sparkle */}
      <path
        d="M49 13C49 16.5 47 18.5 43.5 18.5C47 18.5 49 20.5 49 24C49 20.5 51 18.5 54.5 18.5C51 18.5 49 16.5 49 13Z"
        fill="currentColor"
      />
      {/* Lower-right 4-point sparkle */}
      <path
        d="M45 31C45 34.5 43 36.5 39.5 36.5C43 36.5 45 38.5 45 42C45 38.5 47 36.5 50.5 36.5C47 36.5 45 34.5 45 31Z"
        fill="currentColor"
      />
      {/* Diagonal magic wand body */}
      <path
        d="M11 50.5L36.5 25L41.5 30L16 55.5L11 50.5Z"
        fill="currentColor"
      />
      {/* Wand tip outline (hollow tip cap like reference icon) */}
      <path
        d="M36.5 25L41 20.5L46 25.5L41.5 30"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/**
 * Global bottom-right Floating Action Button (FAB) with custom magic wand icon
 * that opens a Quick PDF Magic popup.
 */
export function FloatingMagicButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Quick PDF Magic"
          className="fixed bottom-24 right-6 z-50 w-[320px] sm:w-[360px] rounded-2xl bg-white dark:bg-[#1a1a24] border border-[#e2e8f0] dark:border-[#2a2a38] shadow-[0_20px_50px_rgba(15,23,42,0.18)] overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-150"
        >
          <div className="bg-[var(--primary-500,#864FFE)] px-4 py-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <MagicWandIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">Quick PDF Magic</h3>
                <p className="text-[11px] text-white/85">Jump straight into a tool</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close popup"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="p-2.5 flex flex-col gap-1 max-h-[360px] overflow-y-auto">
            {MAGIC_ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#f8f7ff] dark:hover:bg-[#232333] transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#f3efff] dark:bg-[#2a2440] flex items-center justify-center shrink-0">
                    {action.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#181b20] dark:text-white truncate">
                      {action.label}
                    </div>
                    <div className="text-[11px] text-[#64748b] dark:text-[#94a3b8] truncate">
                      {action.description}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#94a3b8] group-hover:text-[#864FFE] group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Quick PDF Magic' : 'Open Quick PDF Magic'}
        aria-expanded={open}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[var(--primary-500,#864FFE)] hover:bg-[#7339f5] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(134,79,254,0.42)] hover:shadow-[0_14px_34px_rgba(134,79,254,0.52)] hover:scale-105 active:scale-95 transition-all cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#864FFE]/30"
      >
        <MagicWandIcon className="w-7 h-7 text-white" />
      </button>
    </>
  );
}
