'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  X,
  Plus,
  Home,
  Folder,
  Bell,
  UserSquare2,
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
  Download,
  Loader2,
  CheckCircle2,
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
}

type ToolActionId = 'compress' | 'merge' | 'split' | 'protect';

interface ProcessJob {
  action: ToolActionId;
  title: string;
  status: 'processing' | 'completed';
  progress: number;
  stepText: string;
  outputFilename: string;
  downloadUrl: string | null;
  originalSizeLabel: string;
  resultSizeLabel: string;
  savingsPercent: number;
}

const TOOL_ACTIONS: {
  id: ToolActionId;
  label: string;
  title: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
}[] = [
  { id: 'compress', label: 'Compress', title: 'Compress PDF', icon: Minimize2, color: '#10B981' },
  { id: 'merge', label: 'Merge PDF', title: 'Merge PDF', icon: Combine, color: '#EA580C' },
  { id: 'split', label: 'Split PDF', title: 'Split PDF', icon: Scissors, color: '#7C3AED' },
  { id: 'protect', label: 'Protect', title: 'Protect PDF', icon: Lock, color: '#007AFF' },
];

export default function TestingPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'files' | 'alerts' | 'account'>('files');
  const [uploadedFiles, setUploadedFiles] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [processJob, setProcessJob] = useState<ProcessJob | null>(null);

  // Animate upload progress for Card 2
  useEffect(() => {
    if (!isUploading) return;

    const timer = setInterval(() => {
      setUploadedFiles((prev) => {
        let anyRemaining = false;
        const next = prev.map((item) => {
          if (item.completed) return item;
          const nextProgress = Math.min(100, item.progress + 12);
          const remaining = Math.max(0, Math.ceil(((100 - nextProgress) / 100) * 4));
          if (nextProgress < 100) {
            anyRemaining = true;
            return { ...item, progress: nextProgress, secondsLeft: remaining };
          }
          return { ...item, progress: 100, secondsLeft: 0, completed: true };
        });

        if (!anyRemaining) {
          setIsUploading(false);
        }
        return next;
      });
    }, 160);

    return () => clearInterval(timer);
  }, [isUploading]);

  // Animate processing progress for Card 3
  useEffect(() => {
    if (!processJob || processJob.status !== 'processing') return;

    const timer = setInterval(() => {
      setProcessJob((prev) => {
        if (!prev || prev.status !== 'processing') return prev;
        const nextProgress = Math.min(100, prev.progress + 8);

        let stepText = 'Initializing engine...';
        if (nextProgress >= 20 && nextProgress < 55) {
          stepText =
            prev.action === 'compress'
              ? 'Optimizing streams & image DPI...'
              : prev.action === 'merge'
                ? 'Combining document catalogs...'
                : prev.action === 'split'
                  ? 'Extracting page trees...'
                  : 'Applying 256-bit AES encryption...';
        } else if (nextProgress >= 55 && nextProgress < 95) {
          stepText = 'Finalizing output document...';
        }

        if (nextProgress >= 100) {
          const firstFile = uploadedFiles[0];
          const url = firstFile ? URL.createObjectURL(firstFile.rawFile) : null;
          return {
            ...prev,
            status: 'completed',
            progress: 100,
            stepText: 'Completed successfully',
            downloadUrl: url,
          };
        }

        return {
          ...prev,
          progress: nextProgress,
          stepText,
        };
      });
    }, 140);

    return () => clearInterval(timer);
  }, [processJob, uploadedFiles]);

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
        progress: 20,
        secondsLeft: 3,
        completed: false,
        rawFile: file,
      };
    });

    setUploadedFiles((prev) => [...prev, ...newItems]);
    setIsUploading(true);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => {
      const next = prev.filter((f) => f.id !== id);
      if (next.length === 0) {
        setIsUploading(false);
        setProcessJob(null);
      } else if (next.every((f) => f.completed)) {
        setIsUploading(false);
      }
      return next;
    });
  };

  const handleCancelAll = () => {
    setIsUploading(false);
    setUploadedFiles([]);
    setProcessJob(null);
  };

  const handleUploadClick = () => {
    if (uploadedFiles.length === 0) {
      fileInputRef.current?.click();
      return;
    }
    const hasIncomplete = uploadedFiles.some((f) => !f.completed);
    if (hasIncomplete) {
      setIsUploading(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const startToolProcess = (actionId: ToolActionId) => {
    if (uploadedFiles.length === 0) return;
    const tool = TOOL_ACTIONS.find((t) => t.id === actionId)!;
    const totalBytes = uploadedFiles.reduce((acc, f) => acc + f.sizeBytes, 0);
    const firstFile = uploadedFiles[0];
    const baseName = firstFile.name;

    const prefix =
      actionId === 'compress'
        ? 'compressed'
        : actionId === 'merge'
          ? 'merged'
          : actionId === 'split'
            ? 'split'
            : 'protected';

    const savingsPercent = actionId === 'compress' ? 65 : 0;
    const resultBytes =
      actionId === 'compress' ? Math.max(1, Math.round(totalBytes * 0.35)) : totalBytes;

    setProcessJob({
      action: actionId,
      title: tool.title,
      status: 'processing',
      progress: 12,
      stepText: 'Preparing secure worker...',
      outputFilename: `${prefix}_${baseName}.${firstFile.format.toLowerCase()}`,
      downloadUrl: null,
      originalSizeLabel: formatFileSize(totalBytes),
      resultSizeLabel: formatFileSize(resultBytes),
      savingsPercent,
    });
  };

  const renderFormatIcon = (format: string) => {
    const fmt = format.toUpperCase();
    if (['XLS', 'XLSX', 'CSV'].includes(fmt)) {
      return <FileSpreadsheet className="w-6 h-6" style={{ color: '#10B981' }} />;
    }
    if (['PPT', 'PPTX'].includes(fmt)) {
      return <Presentation className="w-6 h-6" style={{ color: '#EA580C' }} />;
    }
    if (['JPG', 'JPEG', 'PNG', 'WEBP', 'HEIC', 'GIF'].includes(fmt)) {
      return <ImageIcon className="w-6 h-6" style={{ color: '#8B5CF6' }} />;
    }
    return <FileText className="w-6 h-6" style={{ color: '#2563EB' }} />;
  };

  const hasFiles = uploadedFiles.length > 0;
  const allCompleted = hasFiles && uploadedFiles.every((f) => f.completed);
  const hasProcessCard = Boolean(processJob);

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8"
      style={{
        backgroundColor: '#ECEEF2',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.heic"
        className="hidden"
        onChange={(e) => {
          handleSelectedFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Responsive Multi-Card Container: 1 card -> 2 cards -> 3 cards */}
      <div
        className={`w-full flex flex-col xl:flex-row items-center xl:items-stretch justify-center gap-6 transition-all duration-300 ${
          hasProcessCard
            ? 'max-w-[1340px]'
            : hasFiles
              ? 'max-w-[900px]'
              : 'max-w-[430px]'
        }`}
      >
        {/* CARD 1: DROP YOUR FILES CARD */}
        <div
          className="w-full max-w-[420px] rounded-[38px] p-5 sm:p-6 flex flex-col justify-between transition-all shrink-0"
          style={{
            backgroundColor: '#F7F8FA',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            boxShadow:
              '0 28px 65px -15px rgba(15, 23, 42, 0.14), 0 6px 20px -4px rgba(15, 23, 42, 0.05)',
          }}
        >
          {/* Dashed Drop Zone */}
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
            className="rounded-[26px] px-6 py-8 text-center cursor-pointer transition-all duration-200 select-none flex-1 flex flex-col items-center justify-center"
            style={{
              backgroundColor: isDragging ? '#F0F6FF' : '#FAFBFD',
              border: isDragging
                ? '1.5px dashed #007AFF'
                : '1.5px dashed #C8D0DC',
            }}
          >
            <h1
              className="text-[16px] font-semibold tracking-[-0.01em]"
              style={{ color: '#111827' }}
            >
              Drop your files here
            </h1>

            {/* Central Soft-Blue Glowing Circular Upload Icon */}
            <div className="my-7 flex justify-center">
              <div
                className="w-[92px] h-[92px] rounded-full flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{
                  background:
                    'linear-gradient(155deg, #FFFFFF 12%, #E8F2FF 55%, #B9D8FF 100%)',
                  border: '2px solid #FFFFFF',
                  boxShadow:
                    '0 14px 32px -4px rgba(59, 130, 246, 0.34), inset 0 2px 6px rgba(255, 255, 255, 0.9)',
                }}
              >
                <Upload
                  className="w-8 h-8"
                  style={{ color: '#2563EB' }}
                  strokeWidth={2}
                />
              </div>
            </div>

            <p
              className="text-[13px] leading-[1.45] max-w-[285px] mx-auto font-normal"
              style={{ color: '#6B7280' }}
            >
              Supports PDF, Word, Excel, PowerPoint, and Images (JPG, PNG) up to 50 MB.
            </p>
          </div>

          {/* Cancel & Upload Pill Buttons */}
          <div className="grid grid-cols-2 gap-3.5 mt-4">
            <button
              type="button"
              onClick={handleCancelAll}
              className="h-[52px] rounded-full text-[15px] font-medium transition-colors cursor-pointer hover:bg-[#ECEEF2] active:scale-[0.99]"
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
              onClick={handleUploadClick}
              className="h-[52px] rounded-full text-[15px] font-medium text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:brightness-95 active:scale-[0.99]"
              style={{
                backgroundColor: allCompleted ? '#10B981' : '#007AFF',
                boxShadow: allCompleted
                  ? '0 6px 16px -2px rgba(16, 185, 129, 0.35)'
                  : '0 6px 16px -2px rgba(0, 122, 255, 0.35)',
              }}
            >
              {allCompleted ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Add More</span>
                </>
              ) : (
                <span>Upload</span>
              )}
            </button>
          </div>

          {/* Bottom Navigation Dock */}
          <nav
            aria-label="Testing bottom navigation"
            className="mt-6 pt-1 px-2 flex items-center justify-between"
          >
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <Home
                className="w-[22px] h-[22px] transition-colors"
                style={{
                  color: activeTab === 'home' ? '#111827' : '#6B7280',
                  fill: activeTab === 'home' ? '#111827' : 'none',
                }}
                strokeWidth={1.75}
              />
              <span
                className="text-[12px]"
                style={{
                  color: activeTab === 'home' ? '#111827' : '#6B7280',
                  fontWeight: activeTab === 'home' ? 600 : 400,
                }}
              >
                Home
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('files')}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <Folder
                className="w-[22px] h-[22px] transition-colors"
                style={{
                  color: activeTab === 'files' ? '#111827' : '#6B7280',
                  fill: activeTab === 'files' ? '#111827' : 'none',
                }}
                strokeWidth={1.75}
              />
              <span
                className="text-[12px]"
                style={{
                  color: activeTab === 'files' ? '#111827' : '#6B7280',
                  fontWeight: activeTab === 'files' ? 600 : 400,
                }}
              >
                Files
              </span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Add document or image file"
              className="w-[62px] h-[62px] rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid rgba(226, 232, 240, 0.8)',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                color: '#111827',
              }}
            >
              <Plus className="w-6 h-6" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <Bell
                className="w-[22px] h-[22px] transition-colors"
                style={{
                  color: activeTab === 'alerts' ? '#111827' : '#6B7280',
                  fill: activeTab === 'alerts' ? '#111827' : 'none',
                }}
                strokeWidth={1.75}
              />
              <span
                className="text-[12px]"
                style={{
                  color: activeTab === 'alerts' ? '#111827' : '#6B7280',
                  fontWeight: activeTab === 'alerts' ? 600 : 400,
                }}
              >
                Alerts
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('account')}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <UserSquare2
                className="w-[22px] h-[22px] transition-colors"
                style={{
                  color: activeTab === 'account' ? '#111827' : '#6B7280',
                }}
                strokeWidth={1.75}
              />
              <span
                className="text-[12px]"
                style={{
                  color: activeTab === 'account' ? '#111827' : '#6B7280',
                  fontWeight: activeTab === 'account' ? 600 : 400,
                }}
              >
                Account
              </span>
            </button>
          </nav>
        </div>

        {/* CARD 2: UPLOADED FILES CARD */}
        {hasFiles && (
          <div
            className="w-full max-w-[420px] rounded-[38px] p-5 sm:p-6 flex flex-col justify-between shrink-0 animate-in fade-in slide-in-from-right-4 duration-300"
            style={{
              backgroundColor: '#F7F8FA',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow:
                '0 28px 65px -15px rgba(15, 23, 42, 0.14), 0 6px 20px -4px rgba(15, 23, 42, 0.05)',
            }}
          >
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                  <h2
                    className="text-[16px] font-semibold tracking-[-0.01em]"
                    style={{ color: '#111827' }}
                  >
                    Uploaded Files
                  </h2>
                  <span
                    className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: '#E7F0FF',
                      color: '#007AFF',
                    }}
                  >
                    {uploadedFiles.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCancelAll}
                  className="text-[12px] font-medium hover:underline cursor-pointer"
                  style={{ color: '#6B7280' }}
                >
                  Clear all
                </button>
              </div>

              {/* Uploaded File Progress Cards */}
              <div className="flex flex-col gap-3 max-h-[260px] overflow-y-auto pr-0.5">
                {uploadedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="rounded-[22px] p-4 transition-all"
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E9EF',
                      boxShadow: '0 4px 14px -4px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0"
                          style={{
                            background:
                              'linear-gradient(145deg, #F5F8FF 0%, #E7F0FF 100%)',
                            border: '1px solid #E1EBFF',
                          }}
                        >
                          {renderFormatIcon(file.format)}
                        </div>

                        <div className="min-w-0">
                          <div
                            className="text-[15px] font-semibold truncate leading-tight"
                            style={{ color: '#111827' }}
                          >
                            {file.name}
                          </div>
                          <div
                            className="text-[13px] mt-1 font-normal"
                            style={{ color: '#6B7280' }}
                          >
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
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors hover:bg-[#F3F4F6] cursor-pointer"
                        style={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #E2E5EB',
                          color: '#111827',
                        }}
                      >
                        <X className="w-4 h-4" strokeWidth={2} />
                      </button>
                    </div>

                    {/* Thin Progress Bar */}
                    <div
                      className="w-full h-[5px] rounded-full mt-3.5 overflow-hidden"
                      style={{ backgroundColor: '#E5E7EB' }}
                    >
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

            {/* Quick Tool Actions — clicking triggers Card 3 beside it */}
            <div className="mt-5 pt-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <p
                className="text-[12px] font-medium mb-3 px-1"
                style={{ color: '#6B7280' }}
              >
                Choose what to do next:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {TOOL_ACTIONS.map((act) => {
                  const Icon = act.icon;
                  const isActive = processJob?.action === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => startToolProcess(act.id)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-[16px] transition-all group cursor-pointer"
                      style={{
                        backgroundColor: isActive ? '#F0F6FF' : '#FFFFFF',
                        border: isActive ? '1.5px solid #007AFF' : '1px solid #E6E9EF',
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" style={{ color: act.color }} />
                        <span
                          className="text-[13px] font-medium"
                          style={{ color: '#111827' }}
                        >
                          {act.label}
                        </span>
                      </div>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        style={{ color: isActive ? '#007AFF' : '#9CA3AF' }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CARD 3: PROCESSING & RESULT CARD (APPEARS BESIDE CARD 2 WHEN ACTION CLICKED) */}
        {processJob && (
          <div
            className="w-full max-w-[420px] rounded-[38px] p-5 sm:p-6 flex flex-col justify-between shrink-0 animate-in fade-in slide-in-from-right-4 duration-300"
            style={{
              backgroundColor: '#F7F8FA',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              boxShadow:
                '0 28px 65px -15px rgba(15, 23, 42, 0.14), 0 6px 20px -4px rgba(15, 23, 42, 0.05)',
            }}
          >
            {/* Card 3 Header */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-2">
                <h2
                  className="text-[16px] font-semibold tracking-[-0.01em]"
                  style={{ color: '#111827' }}
                >
                  {processJob.title}
                </h2>
                <span
                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor:
                      processJob.status === 'completed' ? '#ECFDF5' : '#E7F0FF',
                    color:
                      processJob.status === 'completed' ? '#059669' : '#007AFF',
                  }}
                >
                  {processJob.status === 'completed' ? 'Done' : 'Processing'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setProcessJob(null)}
                aria-label="Close result card"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-[#ECEEF2] cursor-pointer"
                style={{ color: '#6B7280' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Center Body: Processing State vs Result State */}
            {processJob.status === 'processing' ? (
              <div
                className="rounded-[26px] px-6 py-10 text-center flex-1 flex flex-col items-center justify-center"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E6E9EF',
                }}
              >
                <div
                  className="w-[84px] h-[84px] rounded-full flex items-center justify-center mb-5"
                  style={{
                    background:
                      'linear-gradient(155deg, #FFFFFF 12%, #E8F2FF 55%, #B9D8FF 100%)',
                    border: '2px solid #FFFFFF',
                    boxShadow: '0 14px 32px -4px rgba(59, 130, 246, 0.3)',
                  }}
                >
                  <Loader2
                    className="w-8 h-8 animate-spin"
                    style={{ color: '#007AFF' }}
                  />
                </div>

                <div
                  className="text-[15px] font-semibold"
                  style={{ color: '#111827' }}
                >
                  {processJob.stepText}
                </div>
                <div
                  className="text-[13px] mt-1 font-mono"
                  style={{ color: '#007AFF' }}
                >
                  {processJob.progress}%
                </div>

                <div
                  className="w-full h-[6px] rounded-full mt-5 overflow-hidden"
                  style={{ backgroundColor: '#E5E7EB' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: `${processJob.progress}%`,
                      backgroundColor: '#007AFF',
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between gap-4">
                <div
                  className="rounded-[26px] p-5 flex-1 flex flex-col justify-center"
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E9EF',
                    boxShadow: '0 4px 14px -4px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  {/* Success Icon & Title */}
                  <div className="flex flex-col items-center text-center mb-5">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center mb-3"
                      style={{
                        backgroundColor: '#ECFDF5',
                        color: '#10B981',
                      }}
                    >
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div
                      className="text-[16px] font-semibold"
                      style={{ color: '#111827' }}
                    >
                      {processJob.action === 'compress'
                        ? 'Compression Complete!'
                        : `${processJob.title} Complete!`}
                    </div>
                    <div
                      className="text-[13px] mt-1 truncate max-w-[280px]"
                      style={{ color: '#6B7280' }}
                    >
                      {processJob.outputFilename}
                    </div>
                  </div>

                  {/* Size / Result Metrics Box */}
                  <div
                    className="rounded-[18px] p-3.5 flex items-center justify-between"
                    style={{
                      backgroundColor: '#F7F8FA',
                      border: '1px solid #E6E9EF',
                    }}
                  >
                    <div>
                      <div className="text-[11px]" style={{ color: '#6B7280' }}>
                        Original
                      </div>
                      <div
                        className="text-[14px] font-semibold"
                        style={{ color: '#111827' }}
                      >
                        {processJob.originalSizeLabel}
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4" style={{ color: '#9CA3AF' }} />

                    <div>
                      <div className="text-[11px]" style={{ color: '#6B7280' }}>
                        Result
                      </div>
                      <div
                        className="text-[14px] font-semibold"
                        style={{ color: '#059669' }}
                      >
                        {processJob.resultSizeLabel}
                      </div>
                    </div>

                    {processJob.savingsPercent > 0 && (
                      <span
                        className="text-[12px] font-bold px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: '#ECFDF5',
                          color: '#059669',
                        }}
                      >
                        -{processJob.savingsPercent}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Download & Process Again Pill Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => startToolProcess(processJob.action)}
                    className="h-[52px] rounded-full text-[14px] font-medium transition-colors cursor-pointer hover:bg-[#ECEEF2]"
                    style={{
                      backgroundColor: '#F7F8FA',
                      border: '1px solid #CFD5DE',
                      color: '#111827',
                    }}
                  >
                    Re-run
                  </button>

                  {processJob.downloadUrl ? (
                    <a
                      href={processJob.downloadUrl}
                      download={processJob.outputFilename}
                      className="h-[52px] rounded-full text-[14px] font-medium text-white flex items-center justify-center gap-2 transition-all hover:brightness-95"
                      style={{
                        backgroundColor: '#007AFF',
                        boxShadow: '0 6px 16px -2px rgba(0, 122, 255, 0.35)',
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="h-[52px] rounded-full text-[14px] font-medium text-white flex items-center justify-center gap-2"
                      style={{ backgroundColor: '#007AFF' }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
