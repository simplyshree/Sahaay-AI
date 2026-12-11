import React, { useRef, useState } from 'react';
import { AlertCircle, FileImage, FileText, Loader2, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import type { AppCopy } from '../i18n/copy';
import type { DocumentAnalysis, Language } from '../types/sahaay';

const MAX_BYTES = 15 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ACCEPTED_EXT_REGEX = /\.(pdf|jpe?g|png)$/i;

interface DocumentUploadSectionProps {
  copy: AppCopy;
  language: Language;
  selectedFile: File | null;
  previewUrl: string | null;
  onSelectFile: (file: File | null) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  error: string | null;
  onClearError: () => void;
  analysis: DocumentAnalysis | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DocumentUploadSection: React.FC<DocumentUploadSectionProps> = ({
  copy,
  language,
  selectedFile,
  previewUrl,
  onSelectFile,
  onAnalyze,
  isAnalyzing,
  error,
  onClearError,
  analysis,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndSelect = (file: File | undefined) => {
    setLocalError(null);
    onClearError();
    if (!file) return;

    const validType = ACCEPTED_TYPES.has(file.type) || ACCEPTED_EXT_REGEX.test(file.name);
    if (!validType) {
      setLocalError(copy.upload.errorInvalidType);
      return;
    }
    if (file.size === 0) {
      setLocalError(copy.upload.errorInvalidType);
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError(copy.upload.errorTooLarge);
      return;
    }
    onSelectFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSelect(file);
  };

  const activeError = localError || error;
  const languageMismatch = analysis && analysis.language !== language;

  return (
    <section id="upload-section" className="scroll-mt-8 py-12">
      <div className="mb-8 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {copy.upload.sectionTitle}
        </h2>
        <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
          {copy.upload.sectionSubtitle}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] p-6 sm:p-8">
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={(e) => {
            validateAndSelect(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="sr-only"
          aria-label={copy.upload.browseButton}
        />

        {!selectedFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
              isDragging
                ? 'border-[var(--accent-primary)] bg-[var(--bg-soft-blue)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-subtle)]'
            }`}
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--bg-soft-blue)] border border-[var(--border-hairline)] text-[var(--accent-primary)]">
              <UploadCloud className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {copy.upload.dropTitle}
            </p>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">{copy.upload.dropHint}</p>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-6 min-h-[48px] rounded-lg bg-[var(--accent-primary)] px-7 py-3 text-base font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              {copy.upload.browseButton}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              {previewUrl && selectedFile.type.startsWith('image/') ? (
                <img
                  src={previewUrl}
                  alt={selectedFile.name}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 shrink-0 rounded-lg border border-[var(--border-hairline)] object-cover bg-[var(--bg-subtle)]"
                />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-soft-blue)] text-[var(--accent-primary)]">
                  {selectedFile.type === 'application/pdf' ? (
                    <FileText className="h-10 w-10" aria-hidden="true" />
                  ) : (
                    <FileImage className="h-10 w-10" aria-hidden="true" />
                  )}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--text-muted)]">
                  {copy.upload.selectedFileLabel}
                </p>
                <p className="mt-1 truncate text-lg font-semibold text-[var(--text-primary)]">
                  {selectedFile.name}
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)] tabular-nums">
                  {selectedFile.type === 'application/pdf' ? 'PDF' : selectedFile.type.replace('image/', '').toUpperCase()}
                  {' · '}
                  {formatBytes(selectedFile.size)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => inputRef.current?.click()}
                className="min-h-[48px] rounded-lg border border-[var(--border-strong)] high-contrast:border-2 bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.upload.changeFileButton}
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => {
                  setLocalError(null);
                  onClearError();
                  onSelectFile(null);
                }}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {copy.upload.clearFile}
              </button>

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={onAnalyze}
                className="min-h-[48px] inline-flex items-center gap-2.5 rounded-lg bg-[var(--accent-primary)] px-7 py-3 text-base font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>{copy.upload.analyzingButton}</span>
                  </>
                ) : (
                  <span>{copy.upload.analyzeButton}</span>
                )}
              </button>
            </div>
          </div>
        )}

        {languageMismatch && !isAnalyzing && selectedFile && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] px-4 py-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {language === 'hi'
                ? 'यह सारांश अंग्रेज़ी में है। आप इसे अभी हिंदी में अपडेट कर सकते हैं।'
                : 'This summary is currently in Hindi. You can update it to English now.'}
            </p>
            <button
              type="button"
              onClick={onAnalyze}
              className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {copy.upload.reanalyzeInLanguage}
            </button>
          </div>
        )}

        {isAnalyzing && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-center gap-4 rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] p-5"
          >
            <Loader2 className="h-6 w-6 shrink-0 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[var(--text-primary)]">{copy.upload.loadingTitle}</p>
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{copy.upload.loadingSubtitle}</p>
            </div>
          </div>
        )}

        {activeError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-300 high-contrast:border-2 high-contrast:border-[var(--border-strong)] bg-red-50 p-4 text-red-900"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <p className="text-sm font-medium leading-relaxed">{activeError}</p>
          </div>
        )}
      </div>
    </section>
  );
};
