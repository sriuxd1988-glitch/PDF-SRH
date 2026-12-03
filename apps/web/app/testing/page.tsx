'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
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
} from 'lucide-react';

interface UploadItem {
  id: string;
  name: string;
  format: string;
  sizeLabel: string;
  progress: number;
  secondsLeft: number;
  completed: boolean;
}

export default function TestingPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'files' | 'alerts' | 'account'>('files');
  const [uploadedFiles, setUploadedFiles] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Animate any active (incomplete) files when uploading
  useEffect(() => {
    if (!isUploading) return;

    const timer = setInterval(() => {
      setUploadedFiles((prev) => {
        let anyRemaining = false;
        const next = prev.map((item) => {
          if (item.completed) return item;
          const nextProgress = Math.min(100, item.progress + 9);
          const remaining = Math.max(0, Math.ceil(((100 - nextProgress) / 100) * 5));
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
    }, 180);

    return () => clearInterval(timer);
  }, [isUploading]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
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
        sizeLabel: formatFileSize(file.size),
        progress: 18,
        secondsLeft: 4,
        completed: false,
      };
    });

    setUploadedFiles((prev) => [...prev, ...newItems]);
    setIsUploading(true);
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => {
      const next = prev.filter((f) => f.id !== id);
      if (next.every((f) => f.completed)) {
        setIsUploading(false);
      }
      return next;
    });
  };

  const handleCancelAll = () => {
    setIsUploading(false);
    setUploadedFiles([]);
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

      {/* Responsive Container: Single centered card initially, 2 cards side-by-side when a file is uploaded */}
      <div
        className={`w-full flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-6 transition-all duration-300 ${
          hasFiles ? 'max-w-[900px]' : 'max-w-[430px]'
        }`}
      >
        {/* CARD 1: DROP YOUR FILES CARD */}
        <div
          className="w-full max-w-[430px] rounded-[38px] p-5 sm:p-6 flex flex-col justify-between transition-all shrink-0"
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

        {/* CARD 2 (BESIDE CARD): APPEARS WHEN FILES ARE UPLOADED */}
        {hasFiles && (
          <div
            className="w-full max-w-[430px] rounded-[38px] p-5 sm:p-6 flex flex-col justify-between animate-in fade-in slide-in-from-right-4 duration-300"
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

            {/* Quick Tool Actions once files are ready */}
            <div className="mt-5 pt-4" style={{ borderTop: '1px solid #E5E7EB' }}>
              <p
                className="text-[12px] font-medium mb-3 px-1"
                style={{ color: '#6B7280' }}
              >
                Choose what to do next:
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { slug: 'compress', label: 'Compress', icon: Minimize2, color: '#10B981' },
                  { slug: 'merge', label: 'Merge PDF', icon: Combine, color: '#EA580C' },
                  { slug: 'split', label: 'Split PDF', icon: Scissors, color: '#7C3AED' },
                  { slug: 'protect', label: 'Protect', icon: Lock, color: '#007AFF' },
                ].map((act) => {
                  const Icon = act.icon;
                  return (
                    <Link
                      key={act.slug}
                      href={`/tools/${act.slug}`}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-[16px] bg-white border border-[#E6E9EF] hover:border-[#007AFF] transition-all group"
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
                        style={{ color: '#9CA3AF' }}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
