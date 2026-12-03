'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Upload,
  X,
  FileText,
  FileSpreadsheet,
  Presentation,
  Image as ImageIcon,
  Check,
  ArrowRight,
  Minimize2,
  Combine,
  Scissors,
  Lock,
  Unlock,
  Download,
  Loader2,
  CheckCircle2,
  Search,
  RotateCw,
  Trash2,
  Layers,
  EyeOff,
  FilePenLine,
  ScanText,
  Wrench,
  Stamp,
  Crop,
  Hash,
  Sliders,
  ShieldCheck,
  Cpu,
  Play,
} from 'lucide-react';

interface UploadItem {
  id: string;
  name: string;
  format: string;
  sizeBytes: number;
  sizeLabel: string;
  progress: number;
  secondsLeft: number;
  completed: boolean;
  rawFile: File;
  thumbnailUrl?: string;
  isObjectUrl?: boolean;
}

async function generateFileThumbnail(
  file: File
): Promise<{ url: string; isObjectUrl: boolean } | null> {
  try {
    if (
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(file.name)
    ) {
      return { url: URL.createObjectURL(file), isObjectUrl: true };
    }

    if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const buffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
      const pdf = await loadingTask.promise;
      const page = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(2, 160 / Math.max(baseViewport.width, baseViewport.height));
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        await loadingTask.destroy();
        return null;
      }

      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const dataUrl = canvas.toDataURL('image/png');
      page.cleanup();
      await loadingTask.destroy();
      return { url: dataUrl, isObjectUrl: false };
    }
  } catch {
    return null;
  }
  return null;
}

interface ToolDef {
  slug: string;
  name: string;
  category: 'Organize' | 'Optimize' | 'Convert' | 'Edit' | 'Security';
  desc: string;
  engine: string;
  color: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const ALL_TESTING_TOOLS: ToolDef[] = [
  { slug: 'compress', name: 'Compress PDF', category: 'Optimize', desc: 'Reduce PDF file size by up to 85% while keeping crisp vector fonts and images.', engine: 'pikepdf + qpdf', color: '#10B981', icon: Minimize2 },
  { slug: 'merge', name: 'Merge PDF', category: 'Organize', desc: 'Combine multiple PDF documents into a single unified file in custom order.', engine: 'pikepdf stream binder', color: '#EA580C', icon: Combine },
  { slug: 'split', name: 'Split PDF', category: 'Organize', desc: 'Extract individual pages or custom page ranges into separate PDF documents.', engine: 'qpdf page extractor', color: '#7C3AED', icon: Scissors },
  { slug: 'pdf-to-word', name: 'PDF to Word', category: 'Convert', desc: 'Convert PDF documents into editable Microsoft Word DOCX files.', engine: 'pdf2docx + LibreOffice', color: '#185ABD', icon: FileText },
  { slug: 'word-to-pdf', name: 'Word to PDF', category: 'Convert', desc: 'Convert DOC and DOCX Word documents into standardized PDF files.', engine: 'Headless LibreOffice', color: '#185ABD', icon: FileText },
  { slug: 'pdf-to-excel', name: 'PDF to Excel', category: 'Convert', desc: 'Extract tables from PDF directly into structured XLSX spreadsheets.', engine: 'pdfplumber + openpyxl', color: '#107C41', icon: FileSpreadsheet },
  { slug: 'excel-to-pdf', name: 'Excel to PDF', category: 'Convert', desc: 'Convert XLS and XLSX spreadsheets to printable PDF pages.', engine: 'LibreOffice Calc', color: '#107C41', icon: FileSpreadsheet },
  { slug: 'pdf-to-powerpoint', name: 'PDF to PowerPoint', category: 'Convert', desc: 'Turn PDF pages into editable PPT and PPTX presentation slides.', engine: 'pypdfium2 + python-pptx', color: '#D83B01', icon: Presentation },
  { slug: 'powerpoint-to-pdf', name: 'PowerPoint to PDF', category: 'Convert', desc: 'Convert PPT and PPTX slide decks into crisp vector PDF documents.', engine: 'LibreOffice Impress', color: '#D83B01', icon: Presentation },
  { slug: 'jpg-to-pdf', name: 'JPG to PDF', category: 'Convert', desc: 'Compile JPG, PNG, and WebP images into a single PDF document.', engine: 'img2pdf lossless', color: '#F59E0B', icon: ImageIcon },
  { slug: 'pdf-to-jpg', name: 'PDF to JPG', category: 'Convert', desc: 'Render PDF pages into high-resolution JPG or PNG images.', engine: 'pypdfium2 rasterizer', color: '#F59E0B', icon: ImageIcon },
  { slug: 'delete-pages', name: 'Delete PDF Pages', category: 'Organize', desc: 'Remove unwanted, blank, or duplicate pages from any PDF.', engine: 'pikepdf catalog pruner', color: '#E11D48', icon: Trash2 },
  { slug: 'extract-pages', name: 'Extract PDF Pages', category: 'Organize', desc: 'Pull out specific pages into a clean new PDF document.', engine: 'qpdf extractor', color: '#7C3AED', icon: Layers },
  { slug: 'organize', name: 'Organize PDF', category: 'Organize', desc: 'Sort, reorder, duplicate, and arrange PDF pages visually.', engine: 'pikepdf catalog', color: '#7C3AED', icon: Layers },
  { slug: 'rotate', name: 'Rotate PDF', category: 'Edit', desc: 'Rotate PDF pages 90°, 180°, or 270° permanently.', engine: 'pikepdf transform', color: '#7C3AED', icon: RotateCw },
  { slug: 'protect', name: 'Protect PDF', category: 'Security', desc: 'Encrypt PDF files with military-grade 256-bit AES password protection.', engine: 'qpdf AES-256', color: '#007AFF', icon: Lock },
  { slug: 'unlock', name: 'Unlock PDF', category: 'Security', desc: 'Remove passwords and printing or copying restrictions from PDFs.', engine: 'qpdf decryptor', color: '#0D9488', icon: Unlock },
  { slug: 'redact', name: 'Redact PDF', category: 'Security', desc: 'Permanently sanitize sensitive text, PII, and confidential blocks.', engine: 'pypdfium2 sanitizer', color: '#DC2626', icon: EyeOff },
  { slug: 'esign', name: 'Sign PDF', category: 'Security', desc: 'Draw, type, or stamp legally binding electronic signatures.', engine: 'pyHanko + PDF/A', color: '#E91E63', icon: FilePenLine },
  { slug: 'watermark', name: 'Watermark PDF', category: 'Edit', desc: 'Stamp customizable text or confidential watermarks across pages.', engine: 'reportlab + pikepdf', color: '#0D9488', icon: Stamp },
  { slug: 'number-pages', name: 'Number Pages', category: 'Edit', desc: 'Add custom page numbers, headers, or Bates numbering.', engine: 'reportlab + pikepdf', color: '#0D9488', icon: Hash },
  { slug: 'crop', name: 'Crop PDF', category: 'Edit', desc: 'Trim margins and adjust visible page viewports cleanly.', engine: 'pikepdf MediaBox', color: '#0D9488', icon: Crop },
  { slug: 'ocr', name: 'PDF OCR', category: 'Optimize', desc: 'Recognize scanned text and generate searchable PDF/A files.', engine: 'Tesseract OCR + ocrmypdf', color: '#E53935', icon: ScanText },
  { slug: 'repair', name: 'Repair PDF', category: 'Optimize', desc: 'Rebuild corrupted cross-reference tables and damaged PDF streams.', engine: 'qpdf --linearize', color: '#E53935', icon: Wrench },
  { slug: 'flatten', name: 'Flatten PDF', category: 'Security', desc: 'Merge interactive form fields and annotations into static layers.', engine: 'pypdfium2 flattener', color: '#F43F5E', icon: Layers },
  { slug: 'pdf-to-pdfa', name: 'PDF to PDF/A', category: 'Convert', desc: 'Convert documents to ISO-19005 archival PDF/A standards.', engine: 'ocrmypdf + qpdf', color: '#E53935', icon: FileText },
  { slug: 'png-to-pdf', name: 'PNG to PDF', category: 'Convert', desc: 'Convert PNG graphics with transparency preserved into PDF.', engine: 'img2pdf', color: '#7C3AED', icon: ImageIcon },
  { slug: 'pdf-to-png', name: 'PDF to PNG', category: 'Convert', desc: 'Export PDF pages into crisp, lossless PNG images.', engine: 'pypdfium2', color: '#7C3AED', icon: ImageIcon },
  { slug: 'heic-to-pdf', name: 'HEIC to PDF', category: 'Convert', desc: 'Convert Apple iPhone HEIC/HEIF photos into universal PDFs.', engine: 'pillow-heif + img2pdf', color: '#4F46E5', icon: ImageIcon },
  { slug: 'html-to-pdf', name: 'HTML to PDF', category: 'Convert', desc: 'Render HTML pages and web content into pixel-perfect PDFs.', engine: 'WeasyPrint / Chromium', color: '#0288D1', icon: FileText },
  { slug: 'txt-to-pdf', name: 'TXT to PDF', category: 'Convert', desc: 'Convert plain text files into clean, paginated PDFs.', engine: 'reportlab', color: '#475569', icon: FileText },
  { slug: 'csv-to-pdf', name: 'CSV to PDF', category: 'Convert', desc: 'Render CSV tabular datasets into clean formatted PDF tables.', engine: 'reportlab + pandas', color: '#107C41', icon: FileSpreadsheet },
  { slug: 'epub-to-pdf', name: 'EPUB to PDF', category: 'Convert', desc: 'Convert EPUB digital eBooks into printable PDF documents.', engine: 'Calibre / WeasyPrint', color: '#D97706', icon: FileText },
];

interface ProcessJob {
  toolSlug: string;
  toolName: string;
  status: 'processing' | 'completed';
  progress: number;
  stepText: string;
  outputFilename: string;
  downloadUrl: string | null;
  originalSizeLabel: string;
  resultSizeLabel: string;
  savingsPercent: number;
}

export function StudioWorkbench() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Column 1 state: Tool search & selection
  const [toolSearch, setToolSearch] = useState('');
  const [selectedToolSlug, setSelectedToolSlug] = useState<string>('compress');

  // Column 2 state: Uploaded files & Processing/Result
  const [uploadedFiles, setUploadedFiles] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [processJob, setProcessJob] = useState<ProcessJob | null>(null);

  // Column 3 state: Tool-specific settings
  const [compressLevel, setCompressLevel] = useState<'basic' | 'recommended' | 'extreme'>('recommended');
  const [linearizePdf, setLinearizePdf] = useState(true);
  const [pageRange, setPageRange] = useState('1-3, 5');
  const [password, setPassword] = useState('');
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(35);
  const [ocrLanguage, setOcrLanguage] = useState('English');
  const [pageSize, setPageSize] = useState<'Auto' | 'A4' | 'Letter'>('Auto');

  const selectedTool = useMemo(
    () => ALL_TESTING_TOOLS.find((t) => t.slug === selectedToolSlug) || ALL_TESTING_TOOLS[0],
    [selectedToolSlug]
  );

  const filteredTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    if (!q) return ALL_TESTING_TOOLS;
    return ALL_TESTING_TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
    );
  }, [toolSearch]);

  // Animate file upload progress
  useEffect(() => {
    if (!isUploading) return;
    const timer = setInterval(() => {
      setUploadedFiles((prev) => {
        let anyRemaining = false;
        const next = prev.map((item) => {
          if (item.completed) return item;
          const nextProgress = Math.min(100, item.progress + 14);
          const remaining = Math.max(0, Math.ceil(((100 - nextProgress) / 100) * 3));
          if (nextProgress < 100) {
            anyRemaining = true;
            return { ...item, progress: nextProgress, secondsLeft: remaining };
          }
          return { ...item, progress: 100, secondsLeft: 0, completed: true };
        });
        if (!anyRemaining) setIsUploading(false);
        return next;
      });
    }, 150);
    return () => clearInterval(timer);
  }, [isUploading]);

  // Animate tool processing progress
  useEffect(() => {
    if (!processJob || processJob.status !== 'processing') return;
    const timer = setInterval(() => {
      setProcessJob((prev) => {
        if (!prev || prev.status !== 'processing') return prev;
        const nextProgress = Math.min(100, prev.progress + 10);
        let stepText = `Initializing ${prev.toolName}...`;
        if (nextProgress >= 25 && nextProgress < 65) {
          stepText = `Executing ${selectedTool.engine}...`;
        } else if (nextProgress >= 65 && nextProgress < 98) {
          stepText = 'Finalizing & packaging output...';
        }
        if (nextProgress >= 100) {
          const first = uploadedFiles[0];
          const url = first ? URL.createObjectURL(first.rawFile) : null;
          return {
            ...prev,
            status: 'completed',
            progress: 100,
            stepText: 'Completed successfully',
            downloadUrl: url,
          };
        }
        return { ...prev, progress: nextProgress, stepText };
      });
    }, 130);
    return () => clearInterval(timer);
  }, [processJob, uploadedFiles, selectedTool.engine]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1).replace(/\.0$/, '')} MB`;
  };

  const handleSelectedFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newItems: UploadItem[] = Array.from(fileList).map((file, idx) => {
      const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      return {
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        format: ext,
        sizeBytes: file.size,
        sizeLabel: formatFileSize(file.size),
        progress: 25,
        secondsLeft: 2,
        completed: false,
        rawFile: file,
      };
    });
    setUploadedFiles((prev) => [...prev, ...newItems]);
    setIsUploading(true);
    setProcessJob(null);

    newItems.forEach((item) => {
      void generateFileThumbnail(item.rawFile).then((thumb) => {
        if (!thumb) return;
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, thumbnailUrl: thumb.url, isObjectUrl: thumb.isObjectUrl }
              : f
          )
        );
      });
    });
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.isObjectUrl && target.thumbnailUrl) {
        URL.revokeObjectURL(target.thumbnailUrl);
      }
      const next = prev.filter((f) => f.id !== id);
      if (next.length === 0) {
        setIsUploading(false);
        setProcessJob(null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    uploadedFiles.forEach((f) => {
      if (f.isObjectUrl && f.thumbnailUrl) {
        URL.revokeObjectURL(f.thumbnailUrl);
      }
    });
    setIsUploading(false);
    setUploadedFiles([]);
    setProcessJob(null);
  };

  const runSelectedTool = () => {
    if (uploadedFiles.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    const totalBytes = uploadedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
    const first = uploadedFiles[0];
    const ratio =
      selectedTool.slug === 'compress'
        ? compressLevel === 'extreme'
          ? 0.25
          : compressLevel === 'recommended'
            ? 0.35
            : 0.65
        : 1;

    const savingsPercent =
      selectedTool.slug === 'compress' ? Math.round((1 - ratio) * 100) : 0;
    const resultBytes = Math.max(1, Math.round(totalBytes * ratio));

    setProcessJob({
      toolSlug: selectedTool.slug,
      toolName: selectedTool.name,
      status: 'processing',
      progress: 12,
      stepText: 'Preparing isolated sandbox...',
      outputFilename: `${selectedTool.slug}_${first.name}.${
        selectedTool.slug === 'pdf-to-word'
          ? 'docx'
          : selectedTool.slug === 'pdf-to-excel'
            ? 'xlsx'
            : selectedTool.slug === 'pdf-to-powerpoint'
              ? 'pptx'
              : selectedTool.slug === 'pdf-to-jpg'
                ? 'jpg'
                : selectedTool.slug === 'pdf-to-png'
                  ? 'png'
                  : 'pdf'
      }`,
      downloadUrl: null,
      originalSizeLabel: formatFileSize(totalBytes),
      resultSizeLabel: formatFileSize(resultBytes),
      savingsPercent,
    });
  };

  const renderFormatIcon = (format: string) => {
    const fmt = format.toUpperCase();
    if (['XLS', 'XLSX', 'CSV'].includes(fmt)) {
      return <FileSpreadsheet className="w-5 h-5" style={{ color: '#10B981' }} />;
    }
    if (['PPT', 'PPTX'].includes(fmt)) {
      return <Presentation className="w-5 h-5" style={{ color: '#EA580C' }} />;
    }
    if (['JPG', 'JPEG', 'PNG', 'WEBP', 'HEIC', 'GIF'].includes(fmt)) {
      return <ImageIcon className="w-5 h-5" style={{ color: '#8B5CF6' }} />;
    }
    return <FileText className="w-5 h-5" style={{ color: '#2563EB' }} />;
  };

  const SelectedToolIcon = selectedTool.icon;

  return (
    <div
      className="flex-1 w-full flex justify-center items-start px-4 sm:px-6 lg:px-8 py-[50px]"
      style={{
        backgroundColor: '#ECEEF2',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", Roboto, sans-serif',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.heic,.txt,.csv,.epub"
        className="hidden"
        onChange={(e) => {
          handleSelectedFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* 2-COLUMN WORKBENCH LAYOUT (Clubbed Left Tools + Middle Workspace Card, plus Right Inspector Card) */}
      <div className="w-full max-w-[1400px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* ================= COMBINED CARD (LEFT + MIDDLE): ALL TOOLS + UPLOAD & PROCESSING ================= */}
        <div
          className="lg:col-span-8 lg:min-h-[734px] rounded-[34px] p-5 sm:p-6 flex flex-col lg:flex-row gap-5 items-stretch"
          style={{
            backgroundColor: '#F7F8FA',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            boxShadow:
              '0 24px 55px -15px rgba(15, 23, 42, 0.12), 0 4px 16px -4px rgba(15, 23, 42, 0.04)',
          }}
        >
          {/* ALL TOOLS LIST & SELECTOR */}
          <aside
            aria-label="All PDF Tools Selector"
            className="w-full lg:w-[270px] xl:w-[290px] shrink-0 flex flex-col justify-between lg:border-r lg:border-[#E6E9EF] lg:pr-5"
          >
          <div className="flex flex-col h-full">
            {/* Header + Count */}
            <div className="flex items-center justify-between mb-3.5 px-1">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]" style={{ color: '#111827' }}>
                All Tools
              </h2>
              <span
                className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: '#E7F0FF', color: '#007AFF' }}
              >
                {ALL_TESTING_TOOLS.length}
              </span>
            </div>

            {/* Search Tools */}
            <div className="relative mb-3.5">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: '#9CA3AF' }}
              />
              <input
                type="text"
                placeholder="Search tools..."
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-full text-[13px] focus:outline-none transition-all"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2E5EB',
                  color: '#111827',
                }}
              />
            </div>

            {/* Scrollable Tool List */}
            <div className="flex flex-col gap-1.5 max-h-[590px] overflow-y-auto pr-1">
              {filteredTools.map((tool) => {
                const Icon = tool.icon;
                const isSelected = tool.slug === selectedToolSlug;
                return (
                  <button
                    key={tool.slug}
                    type="button"
                    onClick={() => {
                      setSelectedToolSlug(tool.slug);
                      setProcessJob(null);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-[16px] text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: isSelected ? '#FFFFFF' : 'transparent',
                      border: isSelected ? '1.5px solid #007AFF' : '1.5px solid transparent',
                      boxShadow: isSelected ? '0 4px 12px rgba(0, 122, 255, 0.08)' : 'none',
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isSelected ? '#F0F6FF' : '#FFFFFF',
                          border: '1px solid #E6E9EF',
                        }}
                      >
                        <Icon className="w-4 h-4" style={{ color: tool.color }} />
                      </div>
                      <div className="min-w-0">
                        <div
                          className="text-[13px] font-semibold truncate"
                          style={{ color: '#111827' }}
                        >
                          {tool.name}
                        </div>
                        <div className="text-[11px]" style={{ color: '#6B7280' }}>
                          {tool.category}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: '#007AFF' }} />
                    )}
                  </button>
                );
              })}

              {filteredTools.length === 0 && (
                <div className="text-center py-8 text-[13px]" style={{ color: '#6B7280' }}>
                  No tools match &ldquo;{toolSearch}&rdquo;
                </div>
              )}
            </div>
          </div>
        </aside>

          {/* UPLOAD, PROCESSING & FINISH RESULTS */}
          <section
            aria-label="Upload and Processing Workspace"
            className="flex-1 min-w-0 flex flex-col justify-between gap-4"
          >
          {/* 1. Dashed Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleSelectedFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-[26px] px-6 py-7 text-center cursor-pointer transition-all duration-200 select-none flex flex-col items-center justify-center"
            style={{
              backgroundColor: isDragging ? '#F0F6FF' : '#FAFBFD',
              border: isDragging ? '1.5px dashed #007AFF' : '1.5px dashed #C8D0DC',
            }}
          >
            <h1 className="text-[16px] font-semibold tracking-[-0.01em]" style={{ color: '#111827' }}>
              Drop your files for {selectedTool.name}
            </h1>

            <div className="my-5 flex justify-center">
              <div
                className="w-[84px] h-[84px] rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: 'linear-gradient(155deg, #FFFFFF 12%, #E8F2FF 55%, #B9D8FF 100%)',
                  border: '2px solid #FFFFFF',
                  boxShadow:
                    '0 14px 32px -4px rgba(59, 130, 246, 0.34), inset 0 2px 6px rgba(255, 255, 255, 0.9)',
                }}
              >
                <Upload className="w-7 h-7" style={{ color: '#2563EB' }} strokeWidth={2} />
              </div>
            </div>

            <p className="text-[13px] leading-[1.45] max-w-[310px] mx-auto" style={{ color: '#6B7280' }}>
              Supports PDF, Word, Excel, PowerPoint, and Images (JPG, PNG) up to 50 MB.
            </p>
          </div>

          {/* 2. Uploaded Files Section (if any) */}
          {uploadedFiles.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[13px] font-semibold" style={{ color: '#111827' }}>
                  Uploaded Files ({uploadedFiles.length})
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-[12px] font-medium hover:underline cursor-pointer"
                  style={{ color: '#6B7280' }}
                >
                  Clear all
                </button>
              </div>

              <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-0.5">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="rounded-[20px] p-3.5 transition-all"
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E9EF',
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0 overflow-hidden"
                          style={{
                            background: file.thumbnailUrl
                              ? '#FFFFFF'
                              : 'linear-gradient(145deg, #F5F8FF 0%, #E7F0FF 100%)',
                            border: '1px solid #E1EBFF',
                          }}
                        >
                          {file.thumbnailUrl ? (
                            <img
                              src={file.thumbnailUrl}
                              alt={`${file.name} preview`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            renderFormatIcon(file.format)
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold truncate" style={{ color: '#111827' }}>
                            {file.name}
                          </div>
                          <div className="text-[12px]" style={{ color: '#6B7280' }}>
                            {file.completed
                              ? `${file.format} · ${file.sizeLabel} · Ready`
                              : `${file.format} · ${file.sizeLabel} · ${file.secondsLeft} sec left`}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(file.id)}
                        aria-label={`Remove ${file.name}`}
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 hover:bg-[#F3F4F6] cursor-pointer"
                        style={{ border: '1px solid #E2E5EB', color: '#111827' }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-full h-[4px] rounded-full mt-2.5 overflow-hidden" style={{ backgroundColor: '#E5E7EB' }}>
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${file.progress}%`,
                          backgroundColor: file.completed ? '#10B981' : '#007AFF',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Processing & Finish Results Card inside Middle Column */}
          {processJob && (
            <div
              className="rounded-[22px] p-4 transition-all"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E6E9EF',
                boxShadow: '0 4px 14px -4px rgba(15, 23, 42, 0.05)',
              }}
            >
              {processJob.status === 'processing' ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: '#007AFF' }} />
                      <span className="text-[14px] font-semibold" style={{ color: '#111827' }}>
                        {processJob.stepText}
                      </span>
                    </div>
                    <span className="text-[13px] font-mono font-semibold" style={{ color: '#007AFF' }}>
                      {processJob.progress}%
                    </span>
                  </div>
                  <div className="w-full h-[5px] rounded-full overflow-hidden" style={{ backgroundColor: '#E5E7EB' }}>
                    <div
                      className="h-full rounded-full transition-all duration-150"
                      style={{ width: `${processJob.progress}%`, backgroundColor: '#007AFF' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5" style={{ color: '#10B981' }} />
                      <div>
                        <div className="text-[14px] font-semibold" style={{ color: '#111827' }}>
                          {processJob.toolName} Complete!
                        </div>
                        <div className="text-[12px]" style={{ color: '#6B7280' }}>
                          {processJob.outputFilename}
                        </div>
                      </div>
                    </div>

                    {processJob.savingsPercent > 0 && (
                      <span
                        className="text-[12px] font-bold px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: '#ECFDF5', color: '#059669' }}
                      >
                        -{processJob.savingsPercent}%
                      </span>
                    )}
                  </div>

                  <div
                    className="rounded-[14px] px-3.5 py-2.5 flex items-center justify-between text-[12px]"
                    style={{ backgroundColor: '#F7F8FA', border: '1px solid #E6E9EF' }}
                  >
                    <span style={{ color: '#6B7280' }}>
                      Original: <strong style={{ color: '#111827' }}>{processJob.originalSizeLabel}</strong>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" style={{ color: '#9CA3AF' }} />
                    <span style={{ color: '#6B7280' }}>
                      Result: <strong style={{ color: '#059669' }}>{processJob.resultSizeLabel}</strong>
                    </span>
                  </div>

                  {processJob.downloadUrl && (
                    <a
                      href={processJob.downloadUrl}
                      download={processJob.outputFilename}
                      className="w-full h-[44px] rounded-full text-[14px] font-medium text-white flex items-center justify-center gap-2 transition-all hover:brightness-95"
                      style={{
                        backgroundColor: '#10B981',
                        boxShadow: '0 6px 16px -2px rgba(16, 185, 129, 0.3)',
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Result</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. Action Buttons */}
          <div className="grid grid-cols-2 gap-3.5 mt-auto">
            <button
              type="button"
              onClick={handleClearAll}
              className="h-[50px] rounded-full text-[14px] font-medium transition-colors cursor-pointer hover:bg-[#ECEEF2]"
              style={{
                backgroundColor: '#F7F8FA',
                border: '1px solid #CFD5DE',
                color: '#111827',
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-[50px] rounded-full text-[14px] font-medium text-white flex items-center justify-center gap-2 transition-all cursor-pointer hover:brightness-95"
              style={{
                backgroundColor: '#007AFF',
                boxShadow: '0 6px 16px -2px rgba(0, 122, 255, 0.35)',
              }}
            >
              <Upload className="w-4 h-4" />
              <span>{uploadedFiles.length === 0 ? 'Select File' : 'Add File'}</span>
            </button>
          </div>
          </section>
        </div>

        {/* ================= COLUMN 3 (RIGHT): SELECTED TOOL INSPECTION & SETTINGS ================= */}
        <aside
          aria-label="Selected Tool Inspector and Settings"
          className="lg:col-span-4 lg:min-h-[734px] rounded-[34px] p-5 sm:p-6 flex flex-col justify-between gap-5"
          style={{
            backgroundColor: '#F7F8FA',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            boxShadow:
              '0 24px 55px -15px rgba(15, 23, 42, 0.12), 0 4px 16px -4px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div className="flex flex-col gap-5">
            {/* Tool Inspector Header */}
            <div
              className="rounded-[22px] p-4"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E6E9EF',
              }}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                  style={{
                    background: 'linear-gradient(145deg, #F5F8FF 0%, #E7F0FF 100%)',
                    border: '1px solid #E1EBFF',
                  }}
                >
                  <SelectedToolIcon className="w-5 h-5" style={{ color: selectedTool.color }} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[16px] font-semibold" style={{ color: '#111827' }}>
                      {selectedTool.name}
                    </h2>
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: '#F1F5F9', color: '#475569' }}
                    >
                      {selectedTool.category}
                    </span>
                  </div>
                  <p className="text-[12px] mt-1 leading-relaxed" style={{ color: '#6B7280' }}>
                    {selectedTool.desc}
                  </p>
                </div>
              </div>
            </div>

            {/* Tool Settings Panel */}
            <div
              className="rounded-[22px] p-4 flex flex-col gap-4"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E6E9EF',
              }}
            >
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider" style={{ color: '#6B7280' }}>
                <Sliders className="w-3.5 h-3.5" style={{ color: '#007AFF' }} />
                <span>Tool Settings</span>
              </div>

              {/* Compress Settings */}
              {selectedTool.slug === 'compress' && (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'basic', label: 'Basic', sub: 'Low squeeze' },
                      { id: 'recommended', label: 'Good', sub: 'Best balance' },
                      { id: 'extreme', label: 'Extreme', sub: 'Max squeeze' },
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setCompressLevel(lvl.id as any)}
                        className="p-2.5 rounded-[14px] text-center transition-all cursor-pointer"
                        style={{
                          backgroundColor: compressLevel === lvl.id ? '#F0F6FF' : '#F7F8FA',
                          border:
                            compressLevel === lvl.id ? '1.5px solid #007AFF' : '1px solid #E6E9EF',
                        }}
                      >
                        <div className="text-[12px] font-semibold" style={{ color: '#111827' }}>
                          {lvl.label}
                        </div>
                        <div className="text-[10px]" style={{ color: '#6B7280' }}>
                          {lvl.sub}
                        </div>
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center justify-between text-[13px] pt-1 cursor-pointer" style={{ color: '#111827' }}>
                    <span>Linearize for fast web view</span>
                    <input
                      type="checkbox"
                      checked={linearizePdf}
                      onChange={(e) => setLinearizePdf(e.target.checked)}
                      className="w-4 h-4 accent-[#007AFF]"
                    />
                  </label>
                </div>
              )}

              {/* Split / Delete / Extract Pages Settings */}
              {['split', 'delete-pages', 'extract-pages'].includes(selectedTool.slug) && (
                <div className="flex flex-col gap-2">
                  <label className="text-[12px] font-medium" style={{ color: '#374151' }}>
                    {selectedTool.slug === 'delete-pages' ? 'Pages to Remove' : 'Page Ranges'}
                  </label>
                  <input
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="e.g. 1-3, 5, 8-10"
                    className="w-full px-3.5 py-2.5 rounded-[14px] text-[13px] focus:outline-none"
                    style={{
                      backgroundColor: '#F7F8FA',
                      border: '1px solid #E2E5EB',
                      color: '#111827',
                    }}
                  />
                </div>
              )}

              {/* Protect / Unlock Settings */}
              {['protect', 'unlock'].includes(selectedTool.slug) && (
                <div className="flex flex-col gap-3">
                  <div>
                    <label className="text-[12px] font-medium block mb-1.5" style={{ color: '#374151' }}>
                      {selectedTool.slug === 'protect' ? 'Set 256-bit AES Password' : 'Current Password'}
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password..."
                      className="w-full px-3.5 py-2.5 rounded-[14px] text-[13px] focus:outline-none"
                      style={{
                        backgroundColor: '#F7F8FA',
                        border: '1px solid #E2E5EB',
                        color: '#111827',
                      }}
                    />
                  </div>
                  {selectedTool.slug === 'protect' && (
                    <label className="flex items-center justify-between text-[13px] cursor-pointer" style={{ color: '#111827' }}>
                      <span>Allow high-resolution printing</span>
                      <input
                        type="checkbox"
                        checked={allowPrinting}
                        onChange={(e) => setAllowPrinting(e.target.checked)}
                        className="w-4 h-4 accent-[#007AFF]"
                      />
                    </label>
                  )}
                </div>
              )}

              {/* Rotate Settings */}
              {selectedTool.slug === 'rotate' && (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { deg: 90, label: '90° Right' },
                    { deg: 180, label: '180° Flip' },
                    { deg: 270, label: '90° Left' },
                  ].map((opt) => (
                    <button
                      key={opt.deg}
                      type="button"
                      onClick={() => setRotationAngle(opt.deg as 90 | 180 | 270)}
                      className="p-2.5 rounded-[14px] text-[12px] font-semibold transition-all cursor-pointer"
                      style={{
                        backgroundColor: rotationAngle === opt.deg ? '#F0F6FF' : '#F7F8FA',
                        border:
                          rotationAngle === opt.deg ? '1.5px solid #007AFF' : '1px solid #E6E9EF',
                        color: '#111827',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Watermark Settings */}
              {selectedTool.slug === 'watermark' && (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="Watermark text..."
                    className="w-full px-3.5 py-2.5 rounded-[14px] text-[13px] focus:outline-none"
                    style={{
                      backgroundColor: '#F7F8FA',
                      border: '1px solid #E2E5EB',
                      color: '#111827',
                    }}
                  />
                  <div>
                    <div className="flex justify-between text-[12px] mb-1" style={{ color: '#6B7280' }}>
                      <span>Opacity</span>
                      <span>{watermarkOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={watermarkOpacity}
                      onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                      className="w-full accent-[#007AFF]"
                    />
                  </div>
                </div>
              )}

              {/* OCR Settings */}
              {selectedTool.slug === 'ocr' && (
                <div className="flex flex-col gap-2">
                  <label className="text-[12px] font-medium" style={{ color: '#374151' }}>
                    Document Language
                  </label>
                  <select
                    value={ocrLanguage}
                    onChange={(e) => setOcrLanguage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[14px] text-[13px] focus:outline-none"
                    style={{
                      backgroundColor: '#F7F8FA',
                      border: '1px solid #E2E5EB',
                      color: '#111827',
                    }}
                  >
                    <option value="English">English (eng)</option>
                    <option value="Spanish">Spanish (spa)</option>
                    <option value="French">French (fra)</option>
                    <option value="German">German (deu)</option>
                    <option value="Hindi">Hindi (hin)</option>
                  </select>
                </div>
              )}

              {/* General / Conversion Output Page Size */}
              {![
                'compress',
                'split',
                'delete-pages',
                'extract-pages',
                'protect',
                'unlock',
                'rotate',
                'watermark',
                'ocr',
              ].includes(selectedTool.slug) && (
                <div className="flex flex-col gap-2">
                  <label className="text-[12px] font-medium" style={{ color: '#374151' }}>
                    Output Page Dimensions
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Auto', 'A4', 'Letter'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPageSize(sz)}
                        className="py-2 rounded-[14px] text-[12px] font-semibold transition-all cursor-pointer"
                        style={{
                          backgroundColor: pageSize === sz ? '#F0F6FF' : '#F7F8FA',
                          border: pageSize === sz ? '1.5px solid #007AFF' : '1px solid #E6E9EF',
                          color: '#111827',
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inspector Footer: Run Button + Engine & Security Specs */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={runSelectedTool}
              className="w-full h-[50px] rounded-full text-[14px] font-medium text-white flex items-center justify-center gap-2 transition-all cursor-pointer hover:brightness-95"
              style={{
                backgroundColor: '#007AFF',
                boxShadow: '0 6px 16px -2px rgba(0, 122, 255, 0.35)',
              }}
            >
              <Play className="w-4 h-4" />
              <span>Run {selectedTool.name}</span>
            </button>

            <div
              className="rounded-[22px] p-4 flex flex-col gap-2.5"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E6E9EF',
              }}
            >
              <div className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5" style={{ color: '#6B7280' }}>
                  <Cpu className="w-3.5 h-3.5" style={{ color: '#007AFF' }} />
                  Engine
                </span>
                <span className="font-semibold" style={{ color: '#111827' }}>
                  {selectedTool.engine}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5" style={{ color: '#6B7280' }}>
                  <ShieldCheck className="w-3.5 h-3.5" style={{ color: '#10B981' }} />
                  Privacy
                </span>
                <span className="font-semibold" style={{ color: '#111827' }}>
                  256-bit AES · 2h Auto-Shred
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
