import React from 'react';
import { Eye, Languages, Type } from 'lucide-react';
import type { AppCopy } from '../i18n/copy';
import type { FontScale, Language } from '../types/sahaay';

interface AccessibilityBarProps {
  copy: AppCopy;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
}

export const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  copy,
  language,
  onLanguageChange,
  fontScale,
  onFontScaleChange,
  highContrast,
  onToggleHighContrast,
}) => {
  const scales: FontScale[] = ['normal', 'large', 'xlarge'];

  return (
    <section
      aria-label="Accessibility and Language Controls"
      className="border-b border-[var(--border-hairline)] high-contrast:border-b-2 bg-[var(--bg-subtle)]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Language Switcher */}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap">
            <Languages className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            {copy.toolbar.languageLabel}
          </span>
          <div
            role="group"
            aria-label={copy.toolbar.languageLabel}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] p-1"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[40px] rounded-md px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)]'
              }`}
            >
              {copy.toolbar.english}
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              aria-pressed={language === 'hi'}
              className={`min-h-[40px] rounded-md px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'hi'
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)]'
              }`}
            >
              {copy.toolbar.hindi}
            </button>
          </div>
        </div>

        {/* Font Size & High Contrast Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] whitespace-nowrap">
              <Type className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              {copy.toolbar.fontSizeLabel}
            </span>
            <div
              role="group"
              aria-label={copy.toolbar.fontSizeLabel}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] p-1"
            >
              {scales.map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => onFontScaleChange(scale)}
                  aria-pressed={fontScale === scale}
                  className={`min-h-[40px] min-w-[44px] rounded-md px-3 py-1.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fontScale === scale
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)]'
                  }`}
                >
                  {copy.toolbar.fontScales[scale]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleHighContrast}
            aria-pressed={highContrast}
            className={`min-h-[44px] inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              highContrast
                ? 'border-[var(--border-strong)] border-2 bg-[var(--accent-primary)] text-[var(--accent-text)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)]'
            }`}
          >
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {highContrast ? copy.toolbar.accessibilityOn : copy.toolbar.accessibilityOff}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
