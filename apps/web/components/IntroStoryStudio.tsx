'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Minimize2,
  Combine,
  Scissors,
  FileText,
  FileSpreadsheet,
  Presentation,
  Image as ImageIcon,
  Lock,
  Unlock,
  RotateCw,
  Stamp,
  ScanText,
  EyeOff,
  FilePenLine,
  Wrench,
  Upload,
  Download,
  Play,
  RotateCcw,
  Search,
  Check,
  ShieldCheck,
  BadgeCheck,
  ChevronDown,
  Sparkles,
  ArrowRight,
  Sliders,
  Trash2,
  Layers,
  Printer,
  Highlighter,
  Eye,
  Hash,
  Crop,
  CheckSquare,
  Share2,
  Send,
  FileCode,
  BookOpen,
  Compass,
  FolderArchive,
  Activity,
  PenTool,
  LayoutTemplate,
  Laptop,
  Camera,
} from 'lucide-react';

type PipelineStage = 1 | 2 | 3 | 4;

interface StagedFile {
  name: string;
  format: string;
  sizeBytes: number;
  sizeLabel: string;
  rawFile: File | null;
}

interface SystemTool {
  slug: string;
  name: string;
  group: 'Optimize & Core' | 'Organize & Edit' | 'Convert to PDF' | 'Convert from PDF' | 'Security & Sign';
  engine: string;
  dotColor: string;
  tagline: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const SYSTEM_TOOLS: SystemTool[] = [
  // --- 1. Optimize & Core (6) ---
  { slug: 'compress', name: 'Compress PDF', group: 'Optimize & Core', engine: 'pikepdf + qpdf', dotColor: '#00C853', tagline: 'Adaptive DPI downsampling & stream linearization', icon: Minimize2 },
  { slug: 'merge', name: 'Merge PDF', group: 'Optimize & Core', engine: 'pikepdf binder', dotColor: '#1A73E8', tagline: 'Lossless multi-document stream concatenation', icon: Combine },
  { slug: 'split', name: 'Split PDF', group: 'Optimize & Core', engine: 'qpdf extractor', dotColor: '#1A73E8', tagline: 'Isolate custom page ranges into clean outputs', icon: Scissors },
  { slug: 'ocr', name: 'PDF OCR', group: 'Optimize & Core', engine: 'Tesseract + ocrmypdf', dotColor: '#FFA000', tagline: 'Optical character recognition into searchable PDF/A', icon: ScanText },
  { slug: 'repair', name: 'Repair PDF', group: 'Optimize & Core', engine: 'qpdf --linearize', dotColor: '#1A73E8', tagline: 'Reconstruct damaged XREF tables & object streams', icon: Wrench },
  { slug: 'print-ready', name: 'Print-Ready PDF', group: 'Optimize & Core', engine: 'Ghostscript-free CMYK', dotColor: '#00C853', tagline: 'Convert to CMYK & embed professional trim bleed marks', icon: Printer },

  // --- 2. Organize & Edit (11) ---
  { slug: 'delete-pages', name: 'Delete PDF Pages', group: 'Organize & Edit', engine: 'pikepdf pruner', dotColor: '#FF5252', tagline: 'Remove unwanted, blank, or duplicate pages', icon: Trash2 },
  { slug: 'extract-pages', name: 'Extract PDF Pages', group: 'Organize & Edit', engine: 'qpdf extractor', dotColor: '#1A73E8', tagline: 'Pull specific page ranges into a clean PDF', icon: Layers },
  { slug: 'organize', name: 'Organize PDF', group: 'Organize & Edit', engine: 'pikepdf catalog', dotColor: '#1A73E8', tagline: 'Sort, reorder, duplicate, and arrange PDF pages', icon: Layers },
  { slug: 'rotate', name: 'Rotate PDF', group: 'Organize & Edit', engine: 'pikepdf transform', dotColor: '#00C853', tagline: 'Permanent 90°, 180°, or 270° page orientation', icon: RotateCw },
  { slug: 'edit-pdf', name: 'Edit PDF', group: 'Organize & Edit', engine: 'pypdfium2 + reportlab', dotColor: '#1A73E8', tagline: 'Add text, shapes, highlights, and markup', icon: FileText },
  { slug: 'annotator', name: 'PDF Annotator', group: 'Organize & Edit', engine: 'pikepdf annotations', dotColor: '#FFA000', tagline: 'Add comments, callouts, and review highlights', icon: Highlighter },
  { slug: 'reader', name: 'PDF Reader', group: 'Organize & Edit', engine: 'pypdfium2 viewer', dotColor: '#1A73E8', tagline: 'Fast, distraction-free browser document reader', icon: Eye },
  { slug: 'number-pages', name: 'Number Pages', group: 'Organize & Edit', engine: 'reportlab + pikepdf', dotColor: '#00C853', tagline: 'Stamp custom headers, footers & Bates numbering', icon: Hash },
  { slug: 'crop', name: 'Crop PDF', group: 'Organize & Edit', engine: 'pikepdf MediaBox', dotColor: '#1A73E8', tagline: 'Trim margins and adjust visible page viewports', icon: Crop },
  { slug: 'watermark', name: 'Watermark PDF', group: 'Organize & Edit', engine: 'reportlab + pikepdf', dotColor: '#FFA000', tagline: 'Stamp vector background text layers', icon: Stamp },
  { slug: 'form-filler', name: 'PDF Form Filler', group: 'Organize & Edit', engine: 'pikepdf AcroForm', dotColor: '#00C853', tagline: 'Fill interactive Acrobat AcroForm fields online', icon: CheckSquare },

  // --- 3. Convert to PDF (25) ---
  { slug: 'word-to-pdf', name: 'Word to PDF', group: 'Convert to PDF', engine: 'Headless LibreOffice', dotColor: '#1A73E8', tagline: 'Convert DOC & DOCX files into standard PDF', icon: FileText },
  { slug: 'excel-to-pdf', name: 'Excel to PDF', group: 'Convert to PDF', engine: 'LibreOffice Calc', dotColor: '#00C853', tagline: 'Convert XLS & XLSX spreadsheets into printable PDF', icon: FileSpreadsheet },
  { slug: 'powerpoint-to-pdf', name: 'PowerPoint to PDF', group: 'Convert to PDF', engine: 'LibreOffice Impress', dotColor: '#FFA000', tagline: 'Convert PPT & PPTX slide decks into vector PDF', icon: Presentation },
  { slug: 'jpg-to-pdf', name: 'JPG to PDF', group: 'Convert to PDF', engine: 'img2pdf lossless', dotColor: '#FFA000', tagline: 'Compile JPG photos into a single unified PDF', icon: ImageIcon },
  { slug: 'images-to-pdf', name: 'Images to PDF', group: 'Convert to PDF', engine: 'img2pdf + Pillow', dotColor: '#FFA000', tagline: 'Combine JPG, PNG, and WebP images into PDF', icon: ImageIcon },
  { slug: 'png-to-pdf', name: 'PNG to PDF', group: 'Convert to PDF', engine: 'img2pdf alpha', dotColor: '#1A73E8', tagline: 'Convert PNG graphics with transparency preserved', icon: ImageIcon },
  { slug: 'heic-to-pdf', name: 'HEIC to PDF', group: 'Convert to PDF', engine: 'pillow-heif + img2pdf', dotColor: '#1A73E8', tagline: 'Convert Apple iPhone HEIC/HEIF photos to PDF', icon: Camera },
  { slug: 'autocad-to-pdf', name: 'AutoCAD to PDF', group: 'Convert to PDF', engine: 'ezdxf + reportlab', dotColor: '#FF5252', tagline: 'Convert DWG & DXF engineering drawings to PDF', icon: Compass },
  { slug: 'openoffice-to-pdf', name: 'OpenOffice to PDF', group: 'Convert to PDF', engine: 'LibreOffice ODF', dotColor: '#1A73E8', tagline: 'Convert ODT, ODS & ODP files to PDF', icon: FileText },
  { slug: 'ebooks-to-pdf', name: 'eBooks to PDF', group: 'Convert to PDF', engine: 'WeasyPrint + ebooklib', dotColor: '#FFA000', tagline: 'Convert EPUB & MOBI eBooks into printable PDF', icon: BookOpen },
  { slug: 'iwork-to-pdf', name: 'iWork to PDF', group: 'Convert to PDF', engine: 'LibreOffice iWork', dotColor: '#1A73E8', tagline: 'Convert Apple Pages, Numbers & Keynote to PDF', icon: Laptop },
  { slug: 'publisher-to-pdf', name: 'Publisher to PDF', group: 'Convert to PDF', engine: 'LibreOffice Draw', dotColor: '#00C853', tagline: 'Convert Microsoft Publisher .pub files to PDF', icon: LayoutTemplate },
  { slug: 'dicom-to-pdf', name: 'DICOM to PDF', group: 'Convert to PDF', engine: 'pydicom + reportlab', dotColor: '#1A73E8', tagline: 'Convert medical DICOM scans into clinical PDF', icon: Activity },
  { slug: 'eps-to-pdf', name: 'EPS to PDF', group: 'Convert to PDF', engine: 'Inkscape / Cairo', dotColor: '#1A73E8', tagline: 'Convert PostScript EPS vector artwork to PDF', icon: PenTool },
  { slug: 'txt-to-pdf', name: 'TXT to PDF', group: 'Convert to PDF', engine: 'reportlab', dotColor: '#1A73E8', tagline: 'Convert plain text files into paginated PDFs', icon: FileText },
  { slug: 'rtf-to-pdf', name: 'RTF to PDF', group: 'Convert to PDF', engine: 'LibreOffice Writer', dotColor: '#1A73E8', tagline: 'Convert Rich Text Format (.rtf) documents to PDF', icon: FileText },
  { slug: 'hwp-to-pdf', name: 'HWP to PDF', group: 'Convert to PDF', engine: 'pyhwp + LibreOffice', dotColor: '#1A73E8', tagline: 'Convert Hangul Word Processor (.hwp) files to PDF', icon: FileText },
  { slug: 'html-to-pdf', name: 'HTML to PDF', group: 'Convert to PDF', engine: 'WeasyPrint / Chromium', dotColor: '#1A73E8', tagline: 'Render HTML pages into pixel-perfect PDFs', icon: FileCode },
  { slug: 'epub-to-pdf', name: 'EPUB to PDF', group: 'Convert to PDF', engine: 'WeasyPrint + ebooklib', dotColor: '#FFA000', tagline: 'Convert EPUB eBooks into printable PDFs', icon: BookOpen },
  { slug: 'zip-to-pdf', name: 'ZIP to PDF', group: 'Convert to PDF', engine: 'zipfile + pikepdf', dotColor: '#1A73E8', tagline: 'Extract and merge ZIP archive files into one PDF', icon: FolderArchive },
  { slug: 'csv-to-pdf', name: 'CSV to PDF', group: 'Convert to PDF', engine: 'pandas + reportlab', dotColor: '#00C853', tagline: 'Render CSV tabular datasets into formatted PDF', icon: FileSpreadsheet },
  { slug: 'odt-to-pdf', name: 'ODT to PDF', group: 'Convert to PDF', engine: 'LibreOffice Writer', dotColor: '#1A73E8', tagline: 'Convert OpenDocument Text (.odt) to PDF', icon: FileText },
  { slug: 'ods-to-pdf', name: 'ODS to PDF', group: 'Convert to PDF', engine: 'LibreOffice Calc', dotColor: '#00C853', tagline: 'Convert OpenDocument Spreadsheets (.ods) to PDF', icon: FileSpreadsheet },
  { slug: 'odp-to-pdf', name: 'ODP to PDF', group: 'Convert to PDF', engine: 'LibreOffice Impress', dotColor: '#FFA000', tagline: 'Convert OpenDocument Presentations (.odp) to PDF', icon: Presentation },
  { slug: 'pages-to-pdf', name: 'Pages to PDF', group: 'Convert to PDF', engine: 'LibreOffice Pages', dotColor: '#1A73E8', tagline: 'Convert Apple Pages (.pages) directly to PDF', icon: Laptop },

  // --- 4. Convert from PDF (9) ---
  { slug: 'pdf-converter', name: 'PDF Converter', group: 'Convert from PDF', engine: 'Multi-engine router', dotColor: '#1A73E8', tagline: 'Universal multi-format PDF conversion hub', icon: FileText },
  { slug: 'pdf-to-word', name: 'PDF to Word', group: 'Convert from PDF', engine: 'pdf2docx + LibreOffice', dotColor: '#1A73E8', tagline: 'Reconstruct tables, fonts & layout into DOCX', icon: FileText },
  { slug: 'pdf-to-excel', name: 'PDF to Excel', group: 'Convert from PDF', engine: 'pdfplumber + openpyxl', dotColor: '#00C853', tagline: 'Extract PDF tables into structured XLSX sheets', icon: FileSpreadsheet },
  { slug: 'pdf-to-powerpoint', name: 'PDF to PowerPoint', group: 'Convert from PDF', engine: 'pypdfium2 + python-pptx', dotColor: '#FFA000', tagline: 'Turn PDF pages into editable PPTX slides', icon: Presentation },
  { slug: 'pdf-to-jpg', name: 'PDF to JPG', group: 'Convert from PDF', engine: 'pypdfium2 rasterizer', dotColor: '#FFA000', tagline: 'Render PDF pages into high-resolution JPG images', icon: ImageIcon },
  { slug: 'pdf-to-images', name: 'PDF to Images', group: 'Convert from PDF', engine: 'pypdfium2 batch', dotColor: '#FFA000', tagline: 'Batch export all PDF pages to JPG or PNG', icon: ImageIcon },
  { slug: 'pdf-to-png', name: 'PDF to PNG', group: 'Convert from PDF', engine: 'pypdfium2 lossless', dotColor: '#1A73E8', tagline: 'Export PDF pages into crisp, lossless PNGs', icon: ImageIcon },
  { slug: 'extract-pdf-images', name: 'Extract PDF Images', group: 'Convert from PDF', engine: 'pikepdf image ripper', dotColor: '#1A73E8', tagline: 'Extract embedded raster photos at native quality', icon: ImageIcon },
  { slug: 'pdf-to-pdfa', name: 'PDF to PDF/A', group: 'Convert from PDF', engine: 'ocrmypdf + qpdf', dotColor: '#00C853', tagline: 'Convert to ISO-19005 archival PDF/A standard', icon: FileText },

  // --- 5. Security & Sign (7) ---
  { slug: 'protect', name: 'Protect PDF', group: 'Security & Sign', engine: 'qpdf AES-256', dotColor: '#FF5252', tagline: 'Military-grade 256-bit AES encryption', icon: Lock },
  { slug: 'unlock', name: 'Unlock PDF', group: 'Security & Sign', engine: 'qpdf decryptor', dotColor: '#00C853', tagline: 'Strip owner printing & copying restrictions', icon: Unlock },
  { slug: 'redact', name: 'Redact PDF', group: 'Security & Sign', engine: 'pypdfium2 sanitizer', dotColor: '#FF5252', tagline: 'Irreversible PII & content stream sanitization', icon: EyeOff },
  { slug: 'flatten', name: 'Flatten PDF', group: 'Security & Sign', engine: 'pypdfium2 flattener', dotColor: '#FF5252', tagline: 'Merge form fields & annotations into flat layers', icon: Layers },
  { slug: 'esign', name: 'Sign PDF', group: 'Security & Sign', engine: 'pyHanko + PDF/A', dotColor: '#1A73E8', tagline: 'Cryptographic electronic signatures & audit trail', icon: FilePenLine },
  { slug: 'request-signatures', name: 'Request Signatures', group: 'Security & Sign', engine: 'pyHanko workflow', dotColor: '#1A73E8', tagline: 'Send multi-signer signature requests with audit log', icon: Send },
  { slug: 'share', name: 'Share PDF', group: 'Security & Sign', engine: 'Signed S3 Presigner', dotColor: '#00C853', tagline: 'Generate expiring, password-protected share links', icon: Share2 },
];

/**
 * Handcrafted Isometric 3D SVG Station Illustrations (XDragon Data System aesthetic)
 */
function IsometricStationSVG({
  station,
  active,
  completed,
}: {
  station: 1 | 2 | 3 | 4;
  active: boolean;
  completed: boolean;
}) {
  const accent = completed ? '#00C853' : active ? '#1A73E8' : '#94A3B8';
  const topFill = completed ? '#ECFDF5' : active ? '#EFF6FF' : '#F8FAFC';
  const leftFill = completed ? '#D1FAE5' : active ? '#DBEAFE' : '#E2E8F0';
  const rightFill = completed ? '#A7F3D0' : active ? '#BFDBFE' : '#CBD5E1';

  return (
    <svg viewBox="0 0 160 120" className="w-36 h-28 mx-auto select-none overflow-visible">
      {/* Ambient Ground Shadow */}
      <ellipse cx="80" cy="102" rx="52" ry="14" fill="rgba(15, 23, 42, 0.07)" />

      {/* Isometric Base Platform */}
      <polygon
        points="80,52 132,74 80,96 28,74"
        fill={topFill}
        stroke={accent}
        strokeWidth={active || completed ? '1.8' : '1.2'}
      />
      <polygon points="28,74 80,96 80,104 28,82" fill={leftFill} stroke={accent} strokeWidth="1" />
      <polygon points="80,96 132,74 132,82 80,104" fill={rightFill} stroke={accent} strokeWidth="1" />

      {/* Station-Specific 3D Isometric Object */}
      {station === 1 && (
        // Station 1: Floating Isometric Document Stack
        <g className={active ? 'animate-doc-float' : ''}>
          <polygon points="80,18 112,32 80,46 48,32" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <polygon points="48,32 80,46 80,68 48,54" fill="#F1F5F9" stroke={accent} strokeWidth="1.2" />
          <polygon points="80,46 112,32 112,54 80,68" fill="#E2E8F0" stroke={accent} strokeWidth="1.2" />
          {/* Coral Upload Beacon Dot */}
          <circle cx="80" cy="32" r="7" fill={completed ? '#00C853' : '#FF5252'} />
          <path d="M80 35 V29 M77.5 31.5 L80 29 L82.5 31.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}

      {station === 2 && (
        // Station 2: Isometric Configuration Gate / Control Cube
        <g className={active ? 'animate-doc-float' : ''}>
          <polygon points="80,22 106,34 80,46 54,34" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <polygon points="54,34 80,46 80,74 54,62" fill="#EFF6FF" stroke={accent} strokeWidth="1.2" />
          <polygon points="80,46 106,34 106,62 80,74" fill="#DBEAFE" stroke={accent} strokeWidth="1.2" />
          {/* Amber Status Node */}
          <polygon points="80,29 88,34 80,39 72,34" fill={completed ? '#00C853' : '#FFA000'} />
        </g>
      )}

      {station === 3 && (
        // Station 3: Isometric Engine Server Core
        <g className={active ? 'animate-doc-float' : ''}>
          {/* Bottom Core Layer */}
          <polygon points="80,42 108,54 80,66 52,54" fill="#DBEAFE" stroke={accent} strokeWidth="1.2" />
          <polygon points="52,54 80,66 80,76 52,64" fill="#93C5FD" stroke={accent} strokeWidth="1" />
          <polygon points="80,66 108,54 108,64 80,76" fill="#60A5FA" stroke={accent} strokeWidth="1" />
          {/* Top Floating Core Layer */}
          <polygon points="80,18 108,30 80,42 52,30" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <polygon points="52,30 80,42 80,50 52,38" fill="#EFF6FF" stroke={accent} strokeWidth="1.2" />
          <polygon points="80,42 108,30 108,38 80,50" fill="#BFDBFE" stroke={accent} strokeWidth="1.2" />
          <circle cx="80" cy="30" r="5" fill={completed ? '#00C853' : '#1A73E8'} />
        </g>
      )}

      {station === 4 && (
        // Station 4: Isometric Output Vault & Checkmark
        <g className={completed ? 'animate-doc-float' : ''}>
          <polygon points="80,20 110,33 80,46 50,33" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <polygon points="50,33 80,46 80,74 50,61" fill={completed ? '#D1FAE5' : '#F1F5F9'} stroke={accent} strokeWidth="1.2" />
          <polygon points="80,46 110,33 110,61 80,74" fill={completed ? '#A7F3D0' : '#E2E8F0'} stroke={accent} strokeWidth="1.2" />
          <circle cx="80" cy="33" r="8" fill={completed ? '#00C853' : '#CBD5E1'} />
          {completed && (
            <path d="M76.5 33 L79 35.5 L84 30.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          )}
        </g>
      )}
    </svg>
  );
}

/**
 * Mini Sparkline SVG for Bottom KPI Ticker
 */
function MiniSparkline({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 60 22" className="w-14 h-5 overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="2,18 12,14 22,16 32,8 44,11 58,3"
      />
    </svg>
  );
}

export function IntroStoryStudio() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toolSearch, setToolSearch] = useState('');
  const [selectedTool, setSelectedTool] = useState<SystemTool>(SYSTEM_TOOLS[0]);
  const [stage, setStage] = useState<PipelineStage>(1);
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<StagedFile | null>(null);

  // Tool Settings
  const [compressLevel, setCompressLevel] = useState<'basic' | 'recommended' | 'extreme'>('recommended');
  const [password, setPassword] = useState('');
  const [pageRange, setPageRange] = useState('1-4, 6');
  const [rotationAngle, setRotationAngle] = useState<90 | 180 | 270>(90);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');

  // Processing state
  const [progress, setProgress] = useState(0);
  const [statusLog, setStatusLog] = useState('Awaiting ingestion...');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  // Station 02 searchable dropdown state
  const [isToolDropdownOpen, setIsToolDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');

  const dropdownFilteredTools = useMemo(() => {
    const q = dropdownSearch.trim().toLowerCase();
    if (!q) return SYSTEM_TOOLS;
    return SYSTEM_TOOLS.filter(
      (t) => t.name.toLowerCase().includes(q) || t.group.toLowerCase().includes(q)
    );
  }, [dropdownSearch]);

  const groupedTools = useMemo(() => {
    const q = toolSearch.trim().toLowerCase();
    const list = q
      ? SYSTEM_TOOLS.filter(
          (t) => t.name.toLowerCase().includes(q) || t.group.toLowerCase().includes(q)
        )
      : SYSTEM_TOOLS;
    const groups: Record<string, SystemTool[]> = {};
    for (const t of list) {
      if (!groups[t.group]) groups[t.group] = [];
      groups[t.group].push(t);
    }
    return groups;
  }, [toolSearch]);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    return `${(kb / 1024).toFixed(1).replace(/\.0$/, '')} MB`;
  };

  const handleFilePicked = (picked: File | undefined) => {
    if (!picked) return;
    const ext = picked.name.split('.').pop()?.toUpperCase() || 'PDF';
    setFile({
      name: picked.name,
      format: ext,
      sizeBytes: picked.size,
      sizeLabel: formatSize(picked.size),
      rawFile: picked,
    });
    setStage(2);
    setProgress(0);
    setDownloadUrl(null);
    setStatusLog(`Ingested ${picked.name} (${formatSize(picked.size)})`);
  };

  const loadSampleFile = () => {
    const blob = new Blob(['%PDF-1.4 SimplifyPDF XDragon Studio Sample'], {
      type: 'application/pdf',
    });
    const sample = new File([blob], 'Enterprise_Q4_Deck.pdf', { type: 'application/pdf' });
    setFile({
      name: 'Enterprise_Q4_Deck.pdf',
      format: 'PDF',
      sizeBytes: 3240000,
      sizeLabel: '3.2 MB',
      rawFile: sample,
    });
    setStage(2);
    setProgress(0);
    setDownloadUrl(null);
    setStatusLog('Ingested Enterprise_Q4_Deck.pdf (3.2 MB)');
  };

  const runPipeline = () => {
    if (!file) {
      fileInputRef.current?.click();
      return;
    }
    setStage(3);
    setProgress(10);
    setStatusLog('Stage 02 → 03: ClamAV security scan passed...');
  };

  useEffect(() => {
    if (stage !== 3) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 9);
        if (next >= 30 && next < 65) {
          setStatusLog(`Stage 03: Executing ${selectedTool.engine}...`);
        } else if (next >= 65 && next < 98) {
          setStatusLog('Stage 03 → 04: Linearizing & signing S3 output...');
        }
        if (next >= 100) {
          clearInterval(timer);
          if (file?.rawFile) {
            setDownloadUrl(URL.createObjectURL(file.rawFile));
          }
          setStatusLog(`Stage 04: ${selectedTool.name} complete & ready for dispatch.`);
          setTimeout(() => setStage(4), 250);
        }
        return next;
      });
    }, 140);
    return () => clearInterval(timer);
  }, [stage, selectedTool, file]);

  const resetPipeline = () => {
    setFile(null);
    setStage(1);
    setProgress(0);
    setDownloadUrl(null);
    setStatusLog('Awaiting ingestion...');
  };

  const ratio =
    selectedTool.slug === 'compress'
      ? compressLevel === 'extreme'
        ? 0.24
        : compressLevel === 'recommended'
          ? 0.35
          : 0.65
      : 1;
  const resultSizeLabel = file
    ? formatSize(Math.max(1, Math.round(file.sizeBytes * ratio)))
    : '0 B';
  const savingsPercent =
    selectedTool.slug === 'compress' ? Math.round((1 - ratio) * 100) : 0;

  return (
    <div
      className="flex-1 w-full p-4 sm:p-6 lg:p-8 flex justify-center"
      style={{
        backgroundColor: '#E9EEF5',
        backgroundImage:
          'radial-gradient(rgba(26, 115, 232, 0.08) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Inter", "SF Pro Display", sans-serif',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => {
          handleFilePicked(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* STUDIO DISPLAY FRAME */}
      <div
        className="w-full max-w-[1440px] rounded-[28px] bg-white overflow-hidden flex flex-col"
        style={{
          border: '1px solid rgba(255,255,255,0.9)',
          boxShadow:
            '0 32px 80px -20px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.05)',
        }}
      >
        {/* TOP STUDIO COMMAND BAR */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#EEF2F6] flex flex-wrap items-center justify-between gap-4 bg-[#FAFBFD]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1A73E8] text-white font-bold text-xs flex items-center justify-center shadow-xs">
              SP
            </div>
            <div>
              <div className="flex items-center gap-2 text-[13px] font-bold text-[#1E293B]">
                <span>SimplifyPDF Data System</span>
              </div>
            </div>
          </div>

          {/* Live Trust Badges */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#00A843]">
              <BadgeCheck className="w-3.5 h-3.5" />
              Verified
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1A73E8]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Trusted By Users
            </span>
            {file && (
              <button
                type="button"
                onClick={resetPipeline}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* MAIN BODY: LEFT TREE SIDEBAR + RIGHT ISOMETRIC PIPELINE CANVAS */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[270px_1fr] lg:min-h-[680px]">
          {/* LEFT ENTERPRISE TREE SIDEBAR */}
          <aside className="border-b lg:border-b-0 lg:border-r border-[#EEF2F6] bg-[#FAFBFD] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                All PDF Tools
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#1A73E8]">
                {SYSTEM_TOOLS.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                placeholder="Filter all 58 tools..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-[12px] text-[#1E293B] focus:outline-none focus:border-[#1A73E8]"
              />
            </div>

            <div className="flex flex-col gap-4 max-h-[580px] overflow-y-auto pr-1">
              {Object.entries(groupedTools).map(([groupName, tools]) => (
                <div key={groupName}>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] px-2 mb-1.5">
                    <span>{groupName}</span>
                    <span className="text-[10px] font-semibold text-[#64748B]">{tools.length}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {tools.map((t) => {
                      const isActive = t.slug === selectedTool.slug;
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.slug}
                          type="button"
                          onClick={() => {
                            setSelectedTool(t);
                            if (stage === 4) setStage(2);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-[12px] transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#EFF6FF] text-[#1A73E8] font-semibold'
                              : 'text-[#475569] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: t.dotColor }}
                            />
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{t.name}</span>
                          </div>
                          {isActive && <span className="text-[10px] font-mono">ACTIVE</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* RIGHT 3D ISOMETRIC PIPELINE STAGE */}
          <div className="p-6 sm:p-10 flex flex-col justify-between bg-white relative">
            {/* Pipeline Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-[#1E293B]">
                  Hello, Welcome to mixPDF space!
                </h1>
                <p className="text-[13px] text-[#64748B] mt-0.5">
                  All-in-one PDF workspace to compress, merge, split, convert, and secure your documents in seconds.
                </p>
              </div>

              {!file && (
                <button
                  type="button"
                  onClick={loadSampleFile}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#1A73E8] text-[12px] font-semibold text-[#1E293B] transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1A73E8]" />
                  <span>Load Sample PDF</span>
                </button>
              )}
            </div>

            {/* 4-STATION ISOMETRIC TRAJECTORY */}
            <div className="relative py-10">
              {/* Animated SVG Pipeline Connector Line (Desktop) */}
              <svg
                viewBox="0 0 1000 40"
                className="hidden lg:block absolute top-[78px] left-[10%] w-[80%] h-10 pointer-events-none z-0"
                preserveAspectRatio="none"
              >
                <line x1="0" y1="20" x2="1000" y2="20" stroke="#E2E8F0" strokeWidth="3" />
                <line
                  x1="0"
                  y1="20"
                  x2={stage === 1 ? '0' : stage === 2 ? '333' : stage === 3 ? '666' : '1000'}
                  y2="20"
                  stroke={stage === 4 ? '#00C853' : '#1A73E8'}
                  strokeWidth="3.5"
                  strokeDasharray="10 8"
                  className="animate-pipeline-flow transition-all duration-500"
                />
              </svg>

              {/* 4 Elevated Stations Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
                {/* STATION 01: FILE INGESTION */}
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
                  className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                    isDragging
                      ? 'border-[#1A73E8] bg-[#EFF6FF] scale-[1.02]'
                      : stage === 1
                        ? 'border-[#1A73E8]/40 bg-[#FAFBFD] shadow-md'
                        : 'border-[#EEF2F6] bg-white'
                  }`}
                >
                  <IsometricStationSVG station={1} active={stage === 1} completed={stage > 1} />

                  <div className="mt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[28px] font-light tracking-tight text-[#1E293B]">
                        01
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5252]">
                        {file ? 'Ingested' : 'Input'}
                      </span>
                    </div>
                    <div className="text-[13px] font-bold text-[#1E293B] mt-0.5">
                      File Select
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1 truncate">
                      {file ? `${file.name} (${file.sizeLabel})` : 'Drop PDF, Word, Excel or JPG'}
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 w-full py-2 rounded-xl text-[12px] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: file ? '#F1F5F9' : '#1A73E8',
                        color: file ? '#1E293B' : '#FFFFFF',
                      }}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{file ? 'Upload File' : 'Drop or Browse'}</span>
                    </button>
                  </div>
                </div>

                {/* STATION 02: CONFIGURATION GATE (Searchable Tool Dropdown + Settings Box Below) */}
                <div
                  aria-disabled={!file}
                  className={`rounded-2xl p-4 border transition-all duration-300 flex flex-col justify-between relative ${
                    !file
                      ? 'border-[#EEF2F6] bg-[#F8FAFC] opacity-45 grayscale pointer-events-none select-none'
                      : stage === 2
                        ? 'border-[#1A73E8]/40 bg-[#FAFBFD] shadow-md'
                        : 'border-[#EEF2F6] bg-white'
                  }`}
                >
                  <IsometricStationSVG station={2} active={stage === 2} completed={stage > 2} />

                  <div className="mt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[28px] font-light tracking-tight text-[#1E293B]">
                        02
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFA000]">
                        Select Tool
                      </span>
                    </div>

                    {/* Searchable Tool Dropdown */}
                    <div className="relative mt-1.5">
                      <button
                        type="button"
                        disabled={!file}
                        onClick={() => setIsToolDropdownOpen((o) => !o)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:border-[#1A73E8] text-left text-[12px] font-bold text-[#1E293B] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Sliders className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                          <span className="truncate">{selectedTool.name}</span>
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#64748B] shrink-0 transition-transform ${
                            isToolDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isToolDropdownOpen && file && (
                        <div className="absolute left-0 right-0 bottom-full mb-1.5 z-40 rounded-xl border border-[#E2E8F0] bg-white shadow-xl p-2 flex flex-col gap-1.5">
                          <div className="relative">
                            <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                            <input
                              type="text"
                              value={dropdownSearch}
                              onChange={(e) => setDropdownSearch(e.target.value)}
                              placeholder="Search 58 tools..."
                              autoFocus
                              className="w-full pl-7 pr-2 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] text-[#1E293B] focus:outline-none focus:border-[#1A73E8]"
                            />
                          </div>
                          <div className="max-h-44 overflow-y-auto flex flex-col gap-0.5 pr-0.5">
                            {dropdownFilteredTools.map((t) => {
                              const Icon = t.icon;
                              const isSel = t.slug === selectedTool.slug;
                              return (
                                <button
                                  key={t.slug}
                                  type="button"
                                  onClick={() => {
                                    setSelectedTool(t);
                                    setIsToolDropdownOpen(false);
                                    setDropdownSearch('');
                                    if (stage === 4) setStage(2);
                                  }}
                                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left text-[11px] transition-colors cursor-pointer ${
                                    isSel
                                      ? 'bg-[#EFF6FF] text-[#1A73E8] font-semibold'
                                      : 'text-[#475569] hover:bg-[#F1F5F9]'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: t.dotColor }} />
                                  <span className="truncate">{t.name}</span>
                                </button>
                              );
                            })}
                            {dropdownFilteredTools.length === 0 && (
                              <div className="text-[11px] text-[#94A3B8] text-center py-2">
                                No matching tools
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Desired Tool Settings Box Below Dropdown */}
                    <div className="mt-2.5 p-2.5 rounded-xl bg-white border border-[#E2E8F0]">
                      {selectedTool.slug === 'compress' && (
                        <div className="grid grid-cols-3 gap-1">
                          {(['basic', 'recommended', 'extreme'] as const).map((lvl) => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => setCompressLevel(lvl)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold capitalize cursor-pointer ${
                                compressLevel === lvl
                                  ? 'bg-[#1A73E8] text-white'
                                  : 'bg-[#F1F5F9] text-[#475569]'
                              }`}
                            >
                              {lvl === 'recommended' ? 'Good' : lvl}
                            </button>
                          ))}
                        </div>
                      )}

                      {['protect', 'unlock'].includes(selectedTool.slug) && (
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="AES-256 password..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[11px] focus:outline-none focus:border-[#1A73E8]"
                        />
                      )}

                      {['split'].includes(selectedTool.slug) && (
                        <input
                          type="text"
                          value={pageRange}
                          onChange={(e) => setPageRange(e.target.value)}
                          placeholder="Pages: 1-4, 6"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[11px] focus:outline-none focus:border-[#1A73E8]"
                        />
                      )}

                      {selectedTool.slug === 'rotate' && (
                        <div className="grid grid-cols-3 gap-1">
                          {([90, 180, 270] as const).map((deg) => (
                            <button
                              key={deg}
                              type="button"
                              onClick={() => setRotationAngle(deg)}
                              className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                                rotationAngle === deg
                                  ? 'bg-[#1A73E8] text-white'
                                  : 'bg-[#F1F5F9] text-[#475569]'
                              }`}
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
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[11px] focus:outline-none focus:border-[#1A73E8]"
                        />
                      )}

                      {!['compress', 'protect', 'unlock', 'split', 'rotate', 'watermark'].includes(
                        selectedTool.slug
                      ) && (
                        <div className="text-[11px] text-[#64748B] bg-[#F8FAFC] px-2.5 py-1.5 rounded-lg border border-[#EEF2F6]">
                          Auto-calibrated for {selectedTool.engine}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* STATION 03: ENGINE EXECUTION */}
                <div
                  aria-disabled={!file}
                  className={`rounded-2xl p-4 border transition-all duration-300 flex flex-col justify-between ${
                    !file
                      ? 'border-[#EEF2F6] bg-[#F8FAFC] opacity-45 grayscale pointer-events-none select-none'
                      : stage === 3
                        ? 'border-[#1A73E8]/40 bg-[#FAFBFD] shadow-md'
                        : 'border-[#EEF2F6] bg-white'
                  }`}
                >
                  <IsometricStationSVG station={3} active={stage === 3} completed={stage > 3} />

                  <div className="mt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[28px] font-light tracking-tight text-[#1E293B]">
                        03
                      </span>
                      <span className="text-[11px] font-bold font-mono text-[#1A73E8]">
                        {stage === 3 ? `${progress}%` : stage > 3 ? '100%' : 'Idle'}
                      </span>
                    </div>
                    <div className="text-[13px] font-bold text-[#1E293B] mt-0.5">
                      Engine Core
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] mt-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${stage > 3 ? 100 : stage === 3 ? progress : 0}%`,
                          backgroundColor: stage > 3 ? '#00C853' : '#1A73E8',
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={runPipeline}
                      disabled={!file || stage === 3}
                      className="mt-3 w-full py-2 rounded-xl text-[12px] font-semibold text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: !file ? '#CBD5E1' : stage === 3 ? '#64748B' : '#1A73E8',
                      }}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{stage === 3 ? 'Processing...' : `Execute ${selectedTool.name}`}</span>
                    </button>
                  </div>
                </div>

                {/* STATION 04: DISPATCH & OUTPUT */}
                <div
                  aria-disabled={!file}
                  className={`rounded-2xl p-4 border transition-all duration-300 flex flex-col justify-between ${
                    !file
                      ? 'border-[#EEF2F6] bg-[#F8FAFC] opacity-45 grayscale pointer-events-none select-none'
                      : stage === 4
                        ? 'border-[#00C853]/50 bg-[#ECFDF5]/40 shadow-md'
                        : 'border-[#EEF2F6] bg-white'
                  }`}
                >
                  <IsometricStationSVG station={4} active={stage === 4} completed={stage === 4} />

                  <div className="mt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[28px] font-light tracking-tight text-[#1E293B]">
                        04
                      </span>
                      {stage === 4 && savingsPercent > 0 ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#00A843]">
                          -{savingsPercent}%
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#00A843]">
                          {stage === 4 ? 'Dispatched' : 'Output'}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px] font-bold text-[#1E293B] mt-0.5">
                      Task Completed
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1 truncate">
                      {stage === 4 && file
                        ? `${file.sizeLabel} → ${resultSizeLabel}`
                        : 'Awaiting pipeline completion'}
                    </p>

                    {stage === 4 && downloadUrl ? (
                      <a
                        href={downloadUrl}
                        download={`${selectedTool.slug}_${file?.name || 'output.pdf'}`}
                        className="mt-3 w-full py-2 rounded-xl text-[12px] font-bold text-white bg-[#00C853] hover:brightness-95 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    ) : (
                      <div className="mt-3 w-full py-2 rounded-xl text-[12px] font-semibold text-[#94A3B8] bg-[#F8FAFC] border border-[#EEF2F6] text-center">
                        Ready on completion
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
