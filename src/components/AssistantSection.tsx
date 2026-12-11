import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  FileCheck2,
  Loader2,
  Send,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { AppCopy } from '../i18n/copy';
import type { ChatMessage, DocumentAnalysis, Language } from '../types/sahaay';

interface AssistantSectionProps {
  copy: AppCopy;
  language: Language;
  analysis: DocumentAnalysis | null;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  speakingId: string | null;
  ttsSupported: boolean;
  onSpeak: (id: string, text: string, lang: Language) => void;
}

export const AssistantSection: React.FC<AssistantSectionProps> = ({
  copy,
  language,
  analysis,
  messages,
  isLoading,
  error,
  onSendMessage,
  onClearChat,
  speakingId,
  ttsSupported,
  onSpeak,
}) => {
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <section id="assistant-section" className="scroll-mt-8 py-12 border-t border-[var(--border-hairline)] high-contrast:border-t-2">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {copy.assistant.sectionTitle}
          </h2>
          <p className="mt-3 text-base text-[var(--text-secondary)] leading-relaxed">
            {copy.assistant.sectionSubtitle}
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {copy.assistant.clearChat}
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] overflow-hidden">
        {/* Document Context Banner */}
        <div className="border-b border-[var(--border-hairline)] high-contrast:border-b-2 bg-[var(--bg-subtle)] px-6 py-4">
          {analysis ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <FileCheck2 className="h-5 w-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{copy.assistant.withDocBadge}:</span>
                <span className="font-normal text-[var(--text-secondary)]">
                  {analysis.documentType} · {analysis.fileName}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <p className="text-[var(--text-secondary)]">{copy.assistant.noDocNotice}</p>
              <a
                href="#upload-section"
                className="font-semibold text-[var(--accent-primary)] high-contrast:text-[var(--text-primary)] underline underline-offset-4 whitespace-nowrap"
              >
                {copy.assistant.uploadNowLink}
              </a>
            </div>
          )}
        </div>

        {/* Message History */}
        <div
          ref={listRef}
          aria-live="polite"
          className="min-h-[280px] max-h-[520px] overflow-y-auto p-6 space-y-5 bg-[var(--bg-canvas)]"
        >
          {messages.length === 0 ? (
            <div className="rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] p-5">
              <p className="text-base text-[var(--text-primary)] leading-relaxed">
                {copy.assistant.emptyWelcome}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isSpeaking = speakingId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-3xl rounded-xl border px-5 py-4 ${
                      isUser
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-text)]'
                        : 'border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <p className="whitespace-pre-line text-base leading-relaxed">{msg.content}</p>

                    {!isUser && ttsSupported && (
                      <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => onSpeak(msg.id, msg.content, language)}
                          className="min-h-[40px] inline-flex items-center gap-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] high-contrast:border-2 px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)] transition-colors cursor-pointer"
                        >
                          {isSpeaking ? (
                            <>
                              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              <span>{copy.assistant.stopReply}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                              <span>{copy.assistant.readReply}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex items-start">
              <div className="inline-flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{copy.assistant.sendingButton}</span>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-300 high-contrast:border-2 high-contrast:border-[var(--border-strong)] bg-red-50 p-4 text-red-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Suggested Prompts & Input Form */}
        <div className="border-t border-[var(--border-hairline)] high-contrast:border-t-2 bg-[var(--bg-subtle)] p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">
              {copy.assistant.suggestionsLabel}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {copy.assistant.suggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendMessage(prompt)}
                  className="min-h-[42px] rounded-lg border border-[var(--border-strong)] high-contrast:border-2 bg-[var(--bg-canvas)] px-4 py-2 text-left text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="sahaay-chat-input" className="sr-only">
              {copy.assistant.inputPlaceholder}
            </label>
            <input
              id="sahaay-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.assistant.inputPlaceholder}
              disabled={isLoading}
              maxLength={2000}
              className="min-h-[52px] flex-1 rounded-lg border border-[var(--border-strong)] high-contrast:border-2 bg-[var(--bg-canvas)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length === 0}
              className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-7 py-3 text-base font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{copy.assistant.sendButton}</span>
            </button>
          </form>

          {!ttsSupported && (
            <p className="text-xs text-[var(--text-muted)]">{copy.assistant.ttsUnsupported}</p>
          )}
        </div>
      </div>
    </section>
  );
};
