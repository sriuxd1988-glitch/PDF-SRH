'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ArrowRight,
  Combine,
  Minimize2,
  Scissors,
  Lock,
  FilePenLine,
  Sparkles,
} from 'lucide-react';

export function HeroAnimatedDropZone() {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'ready'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const handleFiles = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    const fileArray = Array.from(selectedFiles);
    const totalSize = fileArray.reduce((acc, f) => acc + f.size, 0);

    if (totalSize > 50 * 1024 * 1024) {
      setErrorMessage(
        `Selected files (${formatSize(totalSize)}) exceed the 50MB free tier limit.`
      );
      return;
    }

    setErrorMessage(null);
    setFiles(fileArray);
    setStatus('uploading');
    setUploadProgress(0);

    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 22) + 15;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        setUploadProgress(100);
        setTimeout(() => {
          setStatus('ready');
        }, 300);
      } else {
        setUploadProgress(current);
      }
    }, 90);
  };

  const reset = () => {
    setFiles([]);
    setStatus('idle');
    setUploadProgress(0);
    setErrorMessage(null);
  };

  // Suggest smart actions based on uploaded file extension
  const getSuggestedActions = () => {
    const firstName = files[0]?.name.toLowerCase() || '';
    if (firstName.endsWith('.doc') || firstName.endsWith('.docx')) {
      return [
        { slug: 'word-to-pdf', label: 'Convert Word to PDF', icon: FileText, color: 'bg-[#185ABD]' },
        { slug: 'merge', label: 'Merge with PDFs', icon: Combine, color: 'bg-[#EA580C]' },
      ];
    }
    if (firstName.endsWith('.jpg') || firstName.endsWith('.jpeg') || firstName.endsWith('.png')) {
      return [
        { slug: 'jpg-to-pdf', label: 'Convert Image to PDF', icon: FileText, color: 'bg-[#F59E0B]' },
        { slug: 'images-to-pdf', label: 'Combine Images to PDF', icon: Combine, color: 'bg-[#EA580C]' },
      ];
    }
    return [
      { slug: 'compress', label: 'Compress PDF', icon: Minimize2, color: 'bg-[#10B981]' },
      { slug: 'merge', label: 'Merge PDF', icon: Combine, color: 'bg-[#EA580C]' },
      { slug: 'pdf-to-word', label: 'PDF to Word', icon: FileText, color: 'bg-[#185ABD]' },
      { slug: 'split', label: 'Split PDF', icon: Scissors, color: 'bg-[#7C3AED]' },
      { slug: 'protect', label: 'Protect PDF', icon: Lock, color: 'bg-[#0D9488]' },
      { slug: 'esign', label: 'Sign PDF', icon: FilePenLine, color: 'bg-[#E91E63]' },
    ];
  };

  const active = isDragging || isHovered;

  return (
    <div className="w-full max-w-[460px] mx-auto mb-10">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => status === 'idle' && fileInputRef.current?.click()}
        className={`relative rounded-[28px] bg-white dark:bg-[#161622] px-8 py-10 sm:px-10 sm:py-11 text-center transition-all duration-300 ease-out border border-[#f0f0f5] dark:border-[#242434] ${
          status === 'idle' ? 'cursor-pointer' : ''
        } ${
          isDragging
            ? 'scale-[1.03] ring-4 ring-[var(--primary-500)]/25 shadow-[0_30px_70px_-15px_rgba(134,79,254,0.22)]'
            : 'shadow-[0_25px_60px_-15px_rgba(0,0,0,0.08),0_10px_20px_-5px_rgba(0,0,0,0.04)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55)] hover:shadow-[0_30px_65px_-12px_rgba(0,0,0,0.11)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.heic,.txt"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {/* STAGE 1: IDLE — Animated 3D Layered Document Stack (Pinterest Pin Style) */}
        {status === 'idle' && (
          <div className="flex flex-col items-center">
            {/* Layered 3D Document Illustration */}
            <div className="relative w-36 h-32 mb-6 flex items-center justify-center select-none pointer-events-none">
              {/* Soft Ambient Radial Glow */}
              <div
                className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--primary-500)]/10 via-teal-400/10 to-purple-400/10 blur-2xl transition-opacity duration-500 ${
                  active ? 'opacity-100 scale-110' : 'opacity-60'
                }`}
              />

              {/* Back Left Paper Sheet */}
              <div
                className={`animate-sheet-left absolute w-20 h-24 rounded-2xl bg-[#f1f5f9] dark:bg-[#222232] border border-[#e2e8f0] dark:border-[#2f2f42] shadow-sm transition-transform duration-300 ${
                  active ? '-translate-x-5 -rotate-12 scale-105' : ''
                }`}
              />

              {/* Back Right Paper Sheet */}
              <div
                className={`animate-sheet-right absolute w-20 h-24 rounded-2xl bg-[#f8fafc] dark:bg-[#1e1e2c] border border-[#e2e8f0] dark:border-[#2f2f42] shadow-sm transition-transform duration-300 ${
                  active ? 'translate-x-5 rotate-12 scale-105' : ''
                }`}
              />

              {/* Front Primary Document Sheet with Dog-Ear Fold */}
              <div
                className={`animate-doc-float relative w-24 h-28 rounded-2xl bg-white dark:bg-[#1b1b29] border border-[#e5e7eb] dark:border-[#323246] shadow-[0_12px_28px_-6px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.6)] p-3 flex flex-col justify-between transition-transform duration-300 ${
                  active ? 'scale-105 -translate-y-1' : ''
                }`}
              >
                {/* Dog-Ear Top-Right Corner */}
                <div className="absolute top-0 right-0 w-5 h-5 overflow-hidden rounded-tr-2xl">
                  <div className="w-5 h-5 bg-[#f1f5f9] dark:bg-[#2a2a3c] border-b border-l border-[#e2e8f0] dark:border-[#38384e] rounded-bl-md shadow-xs" />
                </div>

                {/* Skeleton Wireframe Lines */}
                <div className="flex flex-col gap-1.5 mt-1 pr-4">
                  <div className="h-1.5 w-10 rounded-full bg-[#e2e8f0] dark:bg-[#2e2e42]" />
                  <div className="h-1.5 w-14 rounded-full bg-[#edf2f7] dark:bg-[#272738]" />
                </div>

                {/* Floating Format Chip (PDF Badge + Data Rows) */}
                <div
                  className={`relative -mx-4 mb-1 px-2.5 py-2 rounded-xl bg-white dark:bg-[#232334] border border-[#eef0f4] dark:border-[#34344a] shadow-[0_8px_20px_-4px_rgba(15,23,42,0.12)] flex items-center gap-2 transition-transform duration-300 ${
                    active ? 'scale-105' : ''
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#1E2229] dark:bg-[var(--primary-500)] text-white font-extrabold text-[10px] tracking-tight flex items-center justify-center shrink-0 shadow-xs">
                    PDF
                  </div>
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="h-1.5 w-full rounded-full bg-[#e2e8f0] dark:bg-[#3a3a50]" />
                    <div className="h-1.5 w-3/4 rounded-full bg-[#f1f5f9] dark:bg-[#2f2f44]" />
                  </div>
                </div>
              </div>
            </div>

            {errorMessage && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full mb-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage(null)}
                  className="font-bold px-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Heading */}
            <h2 className="font-heading font-bold text-xl sm:text-[22px] text-[#1E2229] dark:text-white tracking-tight">
              Upload Files
            </h2>

            {/* Dual-Action Instruction */}
            <p className="text-sm text-[#6B7280] dark:text-[#94a3b8] mt-1.5 leading-relaxed">
              Drag and drop your files here, or{' '}
              <span className="text-[#0D9488] dark:text-teal-400 font-semibold hover:underline cursor-pointer">
                click to select.
              </span>
            </p>

            {/* Supported Formats Footnote */}
            <p className="text-[12px] text-[#9CA3AF] dark:text-[#64748b] mt-3">
              Supported formats: .pdf, .docx, .xlsx, .pptx, .jpg, .png
            </p>
          </div>
        )}

        {/* STAGE 2: UPLOADING — Smooth Progress Bar */}
        {status === 'uploading' && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary-50)] dark:bg-[#221A38] text-[var(--primary-500)] flex items-center justify-center animate-pulse">
              <FileText className="w-7 h-7" />
            </div>
            <div className="w-full">
              <div className="flex items-center justify-between text-xs font-semibold text-[#1E2229] dark:text-white mb-2">
                <span className="truncate max-w-[240px]">
                  {files[0]?.name}
                  {files.length > 1 ? ` (+${files.length - 1} more)` : ''}
                </span>
                <span className="font-mono text-[var(--primary-500)]">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#f1f5f9] dark:bg-[#242434] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[var(--primary-500)] to-[#0D9488] transition-all duration-150 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-[#6B7280] dark:text-[#94a3b8] mt-2">
                Encrypting & preparing workspace...
              </p>
            </div>
          </div>
        )}

        {/* STAGE 3: READY — Quick Tool Selection for Uploaded File */}
        {status === 'ready' && (
          <div className="flex flex-col items-center gap-4 text-left">
            <div className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#f8fafc] dark:bg-[#1e1e2c] border border-[#e2e8f0] dark:border-[#2e2e42]">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-[#1E2229] dark:text-white truncate">
                    {files[0]?.name}
                    {files.length > 1 ? ` (+${files.length - 1} files)` : ''}
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-[#94a3b8]">
                    {formatSize(files.reduce((a, f) => a + f.size, 0))} · Ready to process
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Remove file"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#94a3b8] mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--primary-500)]" />
                Choose an action for your file:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {getSuggestedActions().map((act) => {
                  const Icon = act.icon;
                  return (
                    <Link
                      key={act.slug}
                      href={`/tools/${act.slug}`}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-[#e2e8f0] dark:border-[#2a2a3c] bg-white dark:bg-[#1a1a28] hover:border-[var(--primary-500)] hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className={`w-6 h-6 rounded-lg ${act.color} text-white flex items-center justify-center shrink-0`}>
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-semibold text-[#1E2229] dark:text-white truncate">
                          {act.label}
                        </span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[var(--primary-500)] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={reset}
              className="text-xs font-medium text-[#6B7280] dark:text-[#94a3b8] hover:text-[#1E2229] dark:hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Upload another file
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
