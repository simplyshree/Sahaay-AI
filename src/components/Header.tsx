import React from 'react';
import type { AppCopy } from '../i18n/copy';

interface HeaderProps {
  copy: AppCopy;
  onJumpToAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({ copy, onJumpToAssistant }) => {
  return (
    <header className="border-b border-[var(--border-hairline)] high-contrast:border-b-2 bg-[var(--bg-canvas)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 hover:text-[var(--accent-primary)] transition-colors"
        >
          {copy.brand}
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
        >
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--accent-primary)] hover:underline underline-offset-4 transition-colors"
          >
            {copy.nav.overview}
          </a>
          <a
            href="#upload-section"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--accent-primary)] hover:underline underline-offset-4 transition-colors"
          >
            {copy.nav.upload}
          </a>
          <a
            href="#assistant-section"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--accent-primary)] hover:underline underline-offset-4 transition-colors"
          >
            {copy.nav.assistant}
          </a>
          <a
            href="#safety-section"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[var(--accent-primary)] hover:underline underline-offset-4 transition-colors"
          >
            {copy.nav.safety}
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToAssistant}
            className="min-h-[44px] rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.nav.startCta}
          </button>
        </div>
      </div>
    </header>
  );
};
