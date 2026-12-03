'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  Minimize2,
  Combine,
  Scissors,
  FileText,
  Lock,
  RotateCw,
  Stamp,
  ScanText,
  Download,
  ArrowRight,
  RotateCcw,
  Check,
  Sparkles,
  X,
} from 'lucide-react';

type StoryStep = 1 | 2 | 3 | 4;

interface StagedFile {
  name: string;
  format: string;
  sizeBytes: number;
  sizeLabel: string;
  rawFile: File | null;
}

interface DockTool {
  slug: string;
  name: string;
  tagline: string;
  color: string;
  gradient: string;
  engine: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const DOCK_TOOLS: DockTool[] = [
  {
    slug: 'compress',
    name: 'Compress',
    tagline: 'Shrink size up to 85% without losing crispness',
    color: '#34C759',
    gradient: 'linear-gradient(145deg, #4CD964 0%, #28A745 100%)',
    engine: 'pikepdf + qpdf',
    icon: Minimize2,
  },
  {
    slug: 'merge',
    name: 'Merge',
    tagline: 'Bind multiple PDFs into one clean document',
    color: '#FF7A2F',
    gradient: 'linear-gradient(145deg, #FF9452 0%, #EA580C 100%)',
    engine: 'pikepdf binder',
    icon: Combine,
  },
  {
    slug: 'split',
    name: 'Split',
    tagline: 'Pull out exact pages or custom ranges',
    color: '#8B5CF6',
    gradient: 'linear-gradient(145deg, #A78BFA 0%, #7C3AED 100%)',
    engine: 'qpdf extractor',
    icon: Scissors,
  },
  {
    slug: 'pdf-to-word',
    name: 'To Word',
    tagline: 'Turn static PDFs into editable DOCX files',
    color: '#2F80ED',
    gradient: 'linear-gradient(145deg, #56CCF2 0%, #2F80ED 100%)',
    engine: 'pdf2docx + LibreOffice',
    icon: FileText,
  },
  {
    slug: 'protect',
    name: 'Protect',
    tagline: 'Lock with 256-bit AES password encryption',
    color: '#0D9488',
    gradient: 'linear-gradient(145deg, #2DD4BF 0%, #0D9488 100%)',
    engine: 'qpdf AES-256',
    icon: Lock,
  },
  {
    slug: 'rotate',
    name: 'Rotate',
    tagline: 'Fix sideways or upside-down pages permanently',
    color: '#EC4899',
    gradient: 'linear-gradient(145deg, #F472B6 0%, #DB2777 100%)',
    engine: 'pikepdf transform',
    icon: RotateCw,
  },
  {
    slug: 'watermark',
    name: 'Watermark',
    tagline: 'Stamp custom text across every page',
    color: '#F59E0B',
    gradient: 'linear-gradient(145deg, #FBBF24 0%, #D97706 100%)',
    engine: 'reportlab + pikepdf',
    icon: Stamp,
  },
  {
    slug: 'ocr',
    name: 'OCR',
    tagline: 'Make scanned PDFs searchable & selectable',
    color: '#EE675C',
    gradient: 'linear-gradient(145deg, #FF8A80 0%, #EE675C 100%)',
    engine: 'Tesseract + ocrmypdf',
    icon: ScanText,
  },
];

/**
 * Handcrafted SVG Mascot ("Pip") inspired by Pin 2's friendly green character.
 * Reacts to the current story step with different expressions and subtle motion.
 */
function PipMascot({ step }: { step: StoryStep }) {
  return (
    <div className="relative w-16 h-16 shrink-0 select-none">
      {/* Soft contact shadow */}
      <div
        className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-11 h-2.5 rounded-full blur-[3px]"
        style={{ backgroundColor: 'rgba(52, 199, 89, 0.28)' }}
      />
      <svg
        viewBox="0 0 80 80"
        className={`w-full h-full transition-transform duration-500 ${
          step === 3 ? 'animate-bounce' : 'hover:scale-105'
        }`}
      >
        <defs>
          <linearGradient id="pipBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#65E87D" />
            <stop offset="55%" stopColor="#34C759" />
            <stop offset="100%" stopColor="#1E9E42" />
          </linearGradient>
          <linearGradient id="pipGloss" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Rounded Squircle Body */}
        <rect
          x="8"
          y="8"
          width="64"
          height="64"
          rx="22"
          fill="url(#pipBody)"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        {/* Top Gloss Highlight */}
        <ellipse cx="40" cy="22" rx="22" ry="10" fill="url(#pipGloss)" />

        {/* Eyes */}
        {step === 4 ? (
          // Happy squinting celebration eyes
          <>
            <path
              d="M24 37 Q28 31 32 37"
              fill="none"
              stroke="#143D20"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M48 37 Q52 31 56 37"
              fill="none"
              stroke="#143D20"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : step === 3 ? (
          // Focused determined eyes
          <>
            <circle cx="29" cy="36" r="4" fill="#143D20" />
            <circle cx="51" cy="36" r="4" fill="#143D20" />
            <circle cx="30.5" cy="34.5" r="1.3" fill="#FFFFFF" />
            <circle cx="52.5" cy="34.5" r="1.3" fill="#FFFFFF" />
          </>
        ) : (
          // Friendly curious eyes
          <>
            <circle cx="28" cy="36" r="4.2" fill="#143D20" />
            <circle cx="52" cy="36" r="4.2" fill="#143D20" />
            <circle cx="29.5" cy="34.5" r="1.5" fill="#FFFFFF" />
            <circle cx="53.5" cy="34.5" r="1.5" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <circle cx="21" cy="44" r="3.5" fill="#FF8A80" opacity="0.55" />
        <circle cx="59" cy="44" r="3.5" fill="#FF8A80" opacity="0.55" />

        {/* Expressive Mouth */}
        {step === 1 && (
          <path
            d="M32 46 Q40 53 48 46"
            fill="none"
            stroke="#143D20"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        {step === 2 && (
          <path
            d="M33 47 Q40 52 47 45"
            fill="none"
            stroke="#143D20"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        {step === 3 && (
          <ellipse cx="40" cy="48" rx="4" ry="3" fill="#143D20" />
        )}
        {step === 4 && (
          <path
            d="M30 45 Q40 57 50 45 Z"
            fill="#143D20"
          />
        )}
      </svg>
    </div>
  );
}

export function IntroStoryStudio() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<StoryStep>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<StagedFile | null>(null);
  const [selectedTool, setSelectedTool] = useState<DockTool>(DOCK_TOOLS[0]);

  // Tool settings
  const [compressLevel, setCompressLevel] = useState<'basic' | 'recommended' | 'extreme'>('recommended');
  const [password, setPassword] = useState('');
  const [pageRange, setPageRange] = useState('1-4');
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');

  // Processing progress
  const [processProgress, setProcessProgress] = useState(0);
  const [processMessage, setProcessMessage] = useState('Warming up permissive sandbox...');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    return `${(kb / 1024).toFixed(1).replace(/\.0$/, '')} MB`;
  };

  const handleFilePicked = (selected: File | undefined) => {
    if (!selected) return;
    const ext = selected.name.split('.').pop()?.toUpperCase() || 'PDF';
    setFile({
      name: selected.name,
      format: ext,
      sizeBytes: selected.size,
      sizeLabel: formatSize(selected.size),
      rawFile: selected,
    });
    setStep(2);
  };

  const handleTrySample = () => {
    const sampleBlob = new Blob(['%PDF-1.4 Sample SimplifyPDF Studio Document'], {
      type: 'application/pdf',
    });
    const sampleFile = new File([sampleBlob], 'Studio_Pitch_Deck_2026.pdf', {
      type: 'application/pdf',
    });
    setFile({
      name: 'Studio_Pitch_Deck_2026.pdf',
      format: 'PDF',
      sizeBytes: 2450000,
      sizeLabel: '2.4 MB',
      rawFile: sampleFile,
    });
    setStep(2);
  };

  const startProcessing = () => {
    setStep(3);
    setProcessProgress(10);
    setProcessMessage('Running ClamAV safety check...');
  };

  useEffect(() => {
    if (step !== 3) return;
    const timer = setInterval(() => {
      setProcessProgress((prev) => {
        const next = Math.min(100, prev + 9);
        if (next >= 25 && next < 55) {
          setProcessMessage(`Executing ${selectedTool.engine}...`);
        } else if (next >= 55 && next < 92) {
          setProcessMessage('Polishing output & linearizing streams...');
        }
        if (next >= 100) {
          clearInterval(timer);
          if (file?.rawFile) {
            setDownloadUrl(URL.createObjectURL(file.rawFile));
          }
          setTimeout(() => setStep(4), 250);
        }
        return next;
      });
    }, 150);
    return () => clearInterval(timer);
  }, [step, selectedTool.engine, file]);

  const resetStory = () => {
    setFile(null);
    setStep(1);
    setProcessProgress(0);
    setDownloadUrl(null);
  };

  const getPipSpeech = () => {
    switch (step) {
      case 1:
        return 'Drop any PDF, Word, Excel, or image into the coral beacon — I’ll guide you from start to finish!';
      case 2:
        return `Got "${file?.name}"! Pick a tool from the spatial dock below and tweak any settings you like.`;
      case 3:
        return `Hang tight! Running ${selectedTool.name} using ${selectedTool.engine} right now...`;
      case 4:
        return `All done! Your processed file is ready. Grab it below or start a new story!`;
    }
  };

  const resultRatio =
    selectedTool.slug === 'compress'
      ? compressLevel === 'extreme'
        ? 0.22
        : compressLevel === 'recommended'
          ? 0.35
          : 0.65
      : 1;
  const resultSizeLabel = file
    ? formatSize(Math.max(1, Math.round(file.sizeBytes * resultRatio)))
    : '0 B';
  const savingsPercent =
    selectedTool.slug === 'compress' ? Math.round((1 - resultRatio) * 100) : 0;

  return (
    <div
      className="flex-1 w-full flex flex-col items-center justify-start px-4 sm:px-6 py-10 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #F6F5F3 0%, #ECEEF2 55%, #E6E9EF 100%)',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", sans-serif',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp"
        className="hidden"
        onChange={(e) => {
          handleFilePicked(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Top Handwritten Welcome Note (Pin 2 Inspiration) + 4-Chapter Stepper */}
      <div className="w-full max-w-[920px] flex flex-col items-center text-center mb-6">
        <span
          className="text-[15px] sm:text-[17px] font-medium mb-3 -rotate-1 inline-block"
          style={{
            color: '#4F772D',
            fontFamily: '"Comic Sans MS", "Bradley Hand", "Segoe Print", cursive, sans-serif',
          }}
        >
          Welcome to the interactive PDF studio :)
        </span>

        {/* Chapter Progress Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[
            { num: 1 as StoryStep, label: '01. Drop File' },
            { num: 2 as StoryStep, label: '02. Pick Tool' },
            { num: 3 as StoryStep, label: '03. Watch It Work' },
            { num: 4 as StoryStep, label: '04. Collect Result' },
          ].map((ch) => {
            const isActive = step === ch.num;
            const isDone = step > ch.num;
            const canClick = ch.num === 1 || (ch.num === 2 && Boolean(file));
            return (
              <button
                key={ch.num}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && setStep(ch.num)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all flex items-center gap-1.5 ${
                  canClick ? 'cursor-pointer' : 'cursor-default'
                }`}
                style={{
                  backgroundColor: isActive
                    ? '#202124'
                    : isDone
                      ? '#E8F8ED'
                      : 'rgba(255,255,255,0.75)',
                  color: isActive ? '#FFFFFF' : isDone ? '#1E8E3E' : '#757575',
                  border: isActive ? '1px solid #202124' : '1px solid rgba(0,0,0,0.06)',
                  boxShadow: isActive ? '0 6px 16px rgba(32,33,36,0.18)' : 'none',
                }}
              >
                {isDone && <Check className="w-3 h-3" />}
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pip Character Guide Bar */}
      <div
        className="w-full max-w-[720px] rounded-[26px] px-5 py-3.5 mb-7 flex items-center gap-4 transition-all"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.95)',
          boxShadow: '0 14px 35px -10px rgba(15, 23, 42, 0.08)',
        }}
      >
        <PipMascot step={step} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E8F8ED] text-[#1E8E3E]">
              Pip · Studio Guide
            </span>
          </div>
          <p className="text-[13px] sm:text-[14px] font-medium leading-snug" style={{ color: '#202124' }}>
            {getPipSpeech()}
          </p>
        </div>
        {file && step > 1 && (
          <button
            type="button"
            onClick={resetStory}
            title="Start over"
            className="p-2 rounded-full hover:bg-[#F1F3F4] transition-colors shrink-0 cursor-pointer"
            style={{ color: '#5F6368' }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ================= CHAPTER 1: EDITORIAL CORAL DROP ZONE (PIN 1) ================= */}
      {step === 1 && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFilePicked(e.dataTransfer.files?.[0]);
          }}
          className="w-full max-w-[600px] rounded-[34px] bg-white px-8 py-10 sm:px-12 sm:py-12 text-center transition-all duration-300"
          style={{
            boxShadow: isDragging
              ? '0 30px 70px -12px rgba(238, 103, 92, 0.25)'
              : '0 25px 60px -15px rgba(0, 0, 0, 0.08), 0 8px 24px -6px rgba(0, 0, 0, 0.04)',
            transform: isDragging ? 'scale(1.02)' : 'scale(1)',
            border: isDragging ? '2px solid #EE675C' : '1px solid rgba(255,255,255,0.9)',
          }}
        >
          {/* Coral Upload Beacon */}
          <div className="flex justify-center mb-6">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer"
              style={{
                background: 'linear-gradient(145deg, #FF7A70 0%, #EE675C 100%)',
                boxShadow: '0 16px 32px -6px rgba(238, 103, 92, 0.45)',
              }}
              aria-label="Upload file"
            >
              <Upload className="w-8 h-8 text-white" strokeWidth={2.2} />
            </button>
          </div>

          <h1
            className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em]"
            style={{ color: '#202124' }}
          >
            Drag &amp; drop
          </h1>

          <p className="text-[14px] mt-2" style={{ color: '#757575' }}>
            .pdf, .docx, .xlsx, .pptx, .jpg, .png or{' '}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-semibold hover:underline cursor-pointer"
              style={{ color: '#EE675C' }}
            >
              browse
            </button>
          </p>

          {/* 2x2 Editorial Guidelines Checklist (Pin 1) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 mt-9 pt-7 text-left border-t border-[#F1F3F4]">
            <div className="flex items-start gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0"
                style={{ border: '2.5px solid #EE675C' }}
              />
              <span className="text-[12px] leading-relaxed" style={{ color: '#5F6368' }}>
                Max file size is <strong style={{ color: '#202124' }}>50 MB</strong> on the free tier
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0"
                style={{ border: '2.5px solid #4FC3F7' }}
              />
              <span className="text-[12px] leading-relaxed" style={{ color: '#5F6368' }}>
                End-to-end <strong style={{ color: '#202124' }}>256-bit AES</strong> direct S3 upload
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0"
                style={{ border: '2.5px solid #4FC3F7' }}
              />
              <span className="text-[12px] leading-relaxed" style={{ color: '#5F6368' }}>
                All files are <strong style={{ color: '#202124' }}>auto-shredded</strong> after 2 hours
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full mt-0.5 shrink-0"
                style={{ border: '2.5px solid #EE675C' }}
              />
              <span className="text-[12px] leading-relaxed" style={{ color: '#5F6368' }}>
                Powered by permissive <strong style={{ color: '#202124' }}>pikepdf &amp; qpdf</strong>
              </span>
            </div>
          </div>

          {/* Instant Demo Trigger */}
          <div className="mt-7">
            <button
              type="button"
              onClick={handleTrySample}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-semibold transition-colors hover:bg-[#F1F3F4] cursor-pointer"
              style={{ color: '#5F6368', border: '1px solid #E5E7EB' }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: '#EE675C' }} />
              <span>No file handy? Try with a sample PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= CHAPTER 2: SPATIAL TACTILE TOOL DOCK (PIN 2) ================= */}
      {step === 2 && file && (
        <div className="w-full max-w-[880px] flex flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Selected File Pill + Active Tool Preview Card */}
          <div
            className="w-full rounded-[30px] bg-white p-6 sm:p-8 flex flex-col gap-6"
            style={{
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(255,255,255,0.9)',
            }}
          >
            {/* Top Row: Staged File + Swap File */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F1F3F4]">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-xs text-white shadow-sm"
                  style={{ background: selectedTool.gradient }}
                >
                  {file.format}
                </div>
                <div>
                  <div className="text-[15px] font-bold" style={{ color: '#202124' }}>
                    {file.name}
                  </div>
                  <div className="text-[12px]" style={{ color: '#757575' }}>
                    {file.sizeLabel} · Ready for {selectedTool.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={resetStory}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold hover:bg-[#F1F3F4] transition-colors cursor-pointer"
                style={{ color: '#5F6368', border: '1px solid #E5E7EB' }}
              >
                <X className="w-3.5 h-3.5" />
                <span>Change File</span>
              </button>
            </div>

            {/* Active Tool Inspector & Quick Settings */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-md">
                <div className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: selectedTool.color }}>
                  Selected Tool · {selectedTool.engine}
                </div>
                <h2 className="text-[22px] font-bold tracking-tight" style={{ color: '#202124' }}>
                  {selectedTool.name} PDF
                </h2>
                <p className="text-[13px] mt-1" style={{ color: '#5F6368' }}>
                  {selectedTool.tagline}
                </p>
              </div>

              {/* Dynamic Tool-Specific Control */}
              <div className="w-full md:w-auto flex-1 max-w-sm">
                {selectedTool.slug === 'compress' && (
                  <div className="grid grid-cols-3 gap-2">
                    {(['basic', 'recommended', 'extreme'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCompressLevel(lvl)}
                        className="py-2.5 px-3 rounded-2xl text-[12px] font-semibold capitalize transition-all cursor-pointer"
                        style={{
                          backgroundColor: compressLevel === lvl ? '#202124' : '#F6F5F3',
                          color: compressLevel === lvl ? '#FFFFFF' : '#5F6368',
                        }}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                )}

                {selectedTool.slug === 'protect' && (
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter 256-bit AES password..."
                    className="w-full px-4 py-3 rounded-2xl text-[13px] focus:outline-none"
                    style={{ backgroundColor: '#F6F5F3', border: '1px solid #E5E7EB', color: '#202124' }}
                  />
                )}

                {selectedTool.slug === 'split' && (
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="Page range (e.g. 1-4, 7)"
                    className="w-full px-4 py-3 rounded-2xl text-[13px] focus:outline-none"
                    style={{ backgroundColor: '#F6F5F3', border: '1px solid #E5E7EB', color: '#202124' }}
                  />
                )}

                {selectedTool.slug === 'rotate' && (
                  <div className="grid grid-cols-3 gap-2">
                    {([90, 180, 270] as const).map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setRotationAngle(deg)}
                        className="py-2.5 rounded-2xl text-[12px] font-semibold transition-all cursor-pointer"
                        style={{
                          backgroundColor: rotationAngle === deg ? '#202124' : '#F6F5F3',
                          color: rotationAngle === deg ? '#FFFFFF' : '#5F6368',
                        }}
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                )}

                {selectedTool.slug === 'watermark' && (
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="Watermark text..."
                    className="w-full px-4 py-3 rounded-2xl text-[13px] focus:outline-none"
                    style={{ backgroundColor: '#F6F5F3', border: '1px solid #E5E7EB', color: '#202124' }}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={startProcessing}
                className="w-full md:w-auto px-7 py-3.5 rounded-full text-[14px] font-bold text-white inline-flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                style={{
                  background: selectedTool.gradient,
                  boxShadow: '0 12px 24px -6px rgba(0, 0, 0, 0.2)',
                }}
              >
                <span>Start {selectedTool.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Spatial Tactile macOS/visionOS Dock (Pin 2) */}
          <div
            className="px-4 py-3.5 rounded-[28px] flex flex-wrap items-center justify-center gap-3 sm:gap-4"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(255, 255, 255, 0.95)',
              boxShadow: '0 24px 50px -12px rgba(15, 23, 42, 0.14)',
            }}
          >
            {DOCK_TOOLS.map((tool) => {
              const Icon = tool.icon;
              const isSelected = selectedTool.slug === tool.slug;
              return (
                <button
                  key={tool.slug}
                  type="button"
                  onClick={() => setSelectedTool(tool)}
                  className="group flex flex-col items-center gap-1.5 transition-all duration-200 cursor-pointer"
                  style={{
                    transform: isSelected ? 'translateY(-6px) scale(1.06)' : 'translateY(0)',
                  }}
                >
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-[18px] flex items-center justify-center text-white transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:scale-105"
                    style={{
                      background: tool.gradient,
                      boxShadow: isSelected
                        ? `0 14px 26px -6px ${tool.color}88`
                        : '0 8px 16px -4px rgba(0,0,0,0.14)',
                      border: isSelected ? '2.5px solid #FFFFFF' : '1.5px solid rgba(255,255,255,0.6)',
                    }}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: isSelected ? '#202124' : '#6B7280' }}
                  >
                    {tool.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= CHAPTER 3: ANIMATED STORY PROCESSING ================= */}
      {step === 3 && (
        <div
          className="w-full max-w-[540px] rounded-[34px] bg-white p-10 text-center flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-300"
          style={{
            boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.08)',
          }}
        >
          <div
            className="w-20 h-20 rounded-[24px] flex items-center justify-center text-white animate-pulse"
            style={{
              background: selectedTool.gradient,
              boxShadow: `0 18px 36px -8px ${selectedTool.color}70`,
            }}
          >
            <selectedTool.icon className="w-9 h-9 text-white" />
          </div>

          <div className="w-full">
            <h2 className="text-[20px] font-bold" style={{ color: '#202124' }}>
              {processMessage}
            </h2>
            <div className="text-[13px] font-mono mt-1.5" style={{ color: selectedTool.color }}>
              {processProgress}%
            </div>

            <div className="w-full h-2.5 rounded-full mt-5 overflow-hidden bg-[#F1F3F4]">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${processProgress}%`,
                  background: selectedTool.gradient,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= CHAPTER 4: TACTILE 3D RESULT SHOWCASE ================= */}
      {step === 4 && file && (
        <div
          className="w-full max-w-[560px] rounded-[34px] bg-white p-8 sm:p-10 text-center flex flex-col items-center gap-6 animate-in fade-in zoom-in-95 duration-300"
          style={{
            boxShadow: '0 28px 65px -15px rgba(0, 0, 0, 0.1)',
          }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: '#E8F8ED', color: '#1E8E3E' }}
          >
            <Check className="w-8 h-8" strokeWidth={2.5} />
          </div>

          <div>
            <h2 className="text-[24px] font-bold tracking-tight" style={{ color: '#202124' }}>
              {selectedTool.name} Complete!
            </h2>
            <p className="text-[13px] mt-1" style={{ color: '#757575' }}>
              {selectedTool.slug}_{file.name}
            </p>
          </div>

          {/* Metrics Card */}
          <div
            className="w-full rounded-[22px] p-4 flex items-center justify-around"
            style={{ backgroundColor: '#F6F5F3', border: '1px solid #ECEEF2' }}
          >
            <div>
              <div className="text-[11px] uppercase tracking-wider" style={{ color: '#757575' }}>
                Before
              </div>
              <div className="text-[16px] font-bold mt-0.5" style={{ color: '#202124' }}>
                {file.sizeLabel}
              </div>
            </div>

            <ArrowRight className="w-5 h-5" style={{ color: '#9CA3AF' }} />

            <div>
              <div className="text-[11px] uppercase tracking-wider" style={{ color: '#757575' }}>
                After
              </div>
              <div className="text-[16px] font-bold mt-0.5" style={{ color: '#1E8E3E' }}>
                {resultSizeLabel}
              </div>
            </div>

            {savingsPercent > 0 && (
              <span
                className="px-3 py-1 rounded-full text-[12px] font-bold"
                style={{ backgroundColor: '#E8F8ED', color: '#1E8E3E' }}
              >
                -{savingsPercent}% saved
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={resetStory}
              className="h-12 rounded-full text-[14px] font-semibold transition-colors hover:bg-[#F1F3F4] cursor-pointer"
              style={{ border: '1px solid #E5E7EB', color: '#202124' }}
            >
              Start Another Story
            </button>

            {downloadUrl ? (
              <a
                href={downloadUrl}
                download={`${selectedTool.slug}_${file.name}`}
                className="h-12 rounded-full text-[14px] font-bold text-white flex items-center justify-center gap-2 transition-transform hover:scale-[1.02]"
                style={{
                  background: selectedTool.gradient,
                  boxShadow: '0 10px 24px -6px rgba(0, 0, 0, 0.22)',
                }}
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={resetStory}
                className="h-12 rounded-full text-[14px] font-bold text-white flex items-center justify-center gap-2"
                style={{ background: selectedTool.gradient }}
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
