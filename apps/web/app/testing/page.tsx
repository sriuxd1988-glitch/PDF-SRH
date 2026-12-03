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
} from 'lucide-react';

interface UploadItem {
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
  const [isUploading, setIsUploading] = useState(false);

  // Default state matches the reference layout adapted for PDF/Office/Images
  const [currentFile, setCurrentFile] = useState<UploadItem | null>({
    name: 'Project_Proposal',
    format: 'PDF',
    sizeLabel: '2.4 MB',
    progress: 65,
    secondsLeft: 4,
    completed: false,
  });

  // Animate progress when user clicks Upload or drops a new file
  useEffect(() => {
    if (!isUploading || !currentFile || currentFile.completed) return;

    const timer = setInterval(() => {
      setCurrentFile((prev) => {
        if (!prev) return null;
        const nextProgress = Math.min(100, prev.progress + 7);
        const remaining = Math.max(0, Math.ceil(((100 - nextProgress) / 100) * 6));
        if (nextProgress >= 100) {
          setIsUploading(false);
          return {
            ...prev,
            progress: 100,
            secondsLeft: 0,
            completed: true,
          };
        }
        return {
          ...prev,
          progress: nextProgress,
          secondsLeft: remaining,
        };
      });
    }, 220);

    return () => clearInterval(timer);
  }, [isUploading, currentFile]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${mb.toFixed(1).replace(/\.0$/, '')} MB`;
  };

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setCurrentFile({
      name: cleanName,
      format: ext,
      sizeLabel: formatFileSize(file.size),
      progress: 18,
      secondsLeft: 5,
      completed: false,
    });
    setIsUploading(true);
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

  const handleCancel = () => {
    setIsUploading(false);
    setCurrentFile(null);
  };

  const handleUploadClick = () => {
    if (!currentFile) {
      fileInputRef.current?.click();
      return;
    }
    if (currentFile.completed) {
      // Reset to a fresh upload prompt
      fileInputRef.current?.click();
      return;
    }
    setIsUploading(true);
  };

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
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.heic"
        className="hidden"
        onChange={(e) => {
          handleSelectedFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Main White/Light-Grey Rounded Card */}
      <div
        className="w-full max-w-[430px] rounded-[38px] p-5 sm:p-6 transition-all"
        style={{
          backgroundColor: '#F7F8FA',
          border: '1px solid rgba(255, 255, 255, 0.9)',
          boxShadow:
            '0 28px 65px -15px rgba(15, 23, 42, 0.14), 0 6px 20px -4px rgba(15, 23, 42, 0.05)',
        }}
      >
        {/* 1. Dashed Drop Zone Container */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleSelectedFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-[26px] px-6 py-7 text-center cursor-pointer transition-all duration-200 select-none"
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
          <div className="my-6 flex justify-center">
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

        {/* 2. File Progress Card */}
        {currentFile && (
          <div
            className="mt-4 rounded-[22px] p-4 transition-all"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E6E9EF',
              boxShadow: '0 4px 14px -4px rgba(15, 23, 42, 0.04)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              {/* Left File Format Thumbnail Icon */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-12 h-12 rounded-[14px] flex items-center justify-center shrink-0"
                  style={{
                    background:
                      'linear-gradient(145deg, #F5F8FF 0%, #E7F0FF 100%)',
                    border: '1px solid #E1EBFF',
                  }}
                >
                  {renderFormatIcon(currentFile.format)}
                </div>

                <div className="min-w-0">
                  <div
                    className="text-[15px] font-semibold truncate leading-tight"
                    style={{ color: '#111827' }}
                  >
                    {currentFile.name}
                  </div>
                  <div
                    className="text-[13px] mt-1 font-normal"
                    style={{ color: '#6B7280' }}
                  >
                    {currentFile.completed
                      ? `${currentFile.format} · ${currentFile.sizeLabel} · Uploaded`
                      : `${currentFile.format} · ${currentFile.sizeLabel} · ${currentFile.secondsLeft} sec left`}
                  </div>
                </div>
              </div>

              {/* Right Circular Dismiss/Cancel Button */}
              <button
                type="button"
                onClick={handleCancel}
                aria-label="Remove file"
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

            {/* Thin Blue Progress Bar */}
            <div
              className="w-full h-[5px] rounded-full mt-4 overflow-hidden"
              style={{ backgroundColor: '#E5E7EB' }}
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${currentFile.progress}%`,
                  backgroundColor: currentFile.completed ? '#10B981' : '#007AFF',
                }}
              />
            </div>
          </div>
        )}

        {/* 3. Cancel & Upload Pill Buttons */}
        <div className="grid grid-cols-2 gap-3.5 mt-4">
          <button
            type="button"
            onClick={handleCancel}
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
              backgroundColor: currentFile?.completed ? '#10B981' : '#007AFF',
              boxShadow: currentFile?.completed
                ? '0 6px 16px -2px rgba(16, 185, 129, 0.35)'
                : '0 6px 16px -2px rgba(0, 122, 255, 0.35)',
            }}
          >
            {currentFile?.completed ? (
              <>
                <Check className="w-4 h-4" />
                <span>Uploaded</span>
              </>
            ) : (
              <span>Upload</span>
            )}
          </button>
        </div>

        {/* 4. Bottom Navigation Bar */}
        <nav
          aria-label="Testing bottom navigation"
          className="mt-6 pt-1 px-2 flex items-center justify-between"
        >
          {/* Home */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex flex-col items-center gap-1 cursor-pointer group"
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

          {/* Files */}
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className="flex flex-col items-center gap-1 cursor-pointer group"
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

          {/* Center Floating Plus Button */}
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

          {/* Alerts */}
          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className="flex flex-col items-center gap-1 cursor-pointer group"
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

          {/* Account */}
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className="flex flex-col items-center gap-1 cursor-pointer group"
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
    </div>
  );
}
