import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  MessageSquarePlus,
  Square,
  Volume2,
} from 'lucide-react';
import type { AppCopy } from '../i18n/copy';
import type { DocumentAnalysis, Language } from '../types/sahaay';

interface AnalysisViewProps {
  copy: AppCopy;
  language: Language;
  analysis: DocumentAnalysis;
  speakingId: string | null;
  ttsSupported: boolean;
  onSpeak: (id: string, text: string, lang: Language) => void;
  onAskQuestion: (question: string) => void;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  copy,
  language,
  analysis,
  speakingId,
  ttsSupported,
  onSpeak,
  onAskQuestion,
}) => {
  const fullSpeechId = `analysis-${analysis.documentId}`;
  const isReadingAll = speakingId === fullSpeechId;

  const buildFullSpeechText = () => {
    const parts: string[] = [
      `${copy.analysis.documentTypeLabel}: ${analysis.documentType}.`,
      `${copy.analysis.summaryTitle}: ${analysis.simpleSummary}`,
    ];
    if (analysis.explicitInstructions.length > 0) {
      parts.push(
        `${copy.analysis.instructionsTitle}: ${analysis.explicitInstructions
          .map((item) => item.instruction)
          .join('. ')}`
      );
    }
    if (analysis.followUpDates.length > 0) {
      parts.push(
        `${copy.analysis.followUpTitle}: ${analysis.followUpDates
          .map((d) => `${d.dateText} - ${d.context}`)
          .join('. ')}`
      );
    }
    if (analysis.unclearOrUnreadable.length > 0) {
      parts.push(
        `${copy.analysis.unclearTitle}: ${analysis.unclearOrUnreadable
          .map((u) => `${u.item}. ${u.actionNeeded}`)
          .join('. ')}`
      );
    }
    return parts.join(' ');
  };

  return (
    <section aria-label={copy.analysis.heading} className="pb-12">
      <div className="rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-canvas)] p-6 sm:p-8">
        {/* Top Summary Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] high-contrast:border-b-2 pb-6">
          <div>
            <p className="text-sm font-medium text-[var(--text-muted)]">
              <span>{copy.analysis.documentTypeLabel}: </span>
              <span className="font-semibold text-[var(--text-primary)]">{analysis.documentType}</span>
              <span aria-hidden="true"> · </span>
              <span>{analysis.fileName}</span>
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {copy.analysis.heading}
            </h3>
          </div>

          {ttsSupported && (
            <button
              type="button"
              onClick={() => onSpeak(fullSpeechId, buildFullSpeechText(), analysis.language)}
              className="min-h-[48px] inline-flex items-center gap-2.5 rounded-lg bg-[var(--bg-soft-blue)] border border-[var(--border-strong)] high-contrast:border-2 px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isReadingAll ? (
                <>
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{copy.analysis.stopReadingButton}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                  <span>{copy.analysis.readAllButton}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Simple Language Summary */}
        <div className="py-6 border-b border-[var(--border-hairline)] high-contrast:border-b-2">
          <div className="flex items-center justify-between gap-4">
            <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {copy.analysis.summaryTitle}
            </h4>
            {ttsSupported && (
              <button
                type="button"
                onClick={() =>
                  onSpeak(`summary-${analysis.documentId}`, analysis.simpleSummary, analysis.language)
                }
                aria-label={
                  speakingId === `summary-${analysis.documentId}`
                    ? copy.analysis.stopReadingButton
                    : copy.assistant.readReply
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-soft-blue)] cursor-pointer"
              >
                {speakingId === `summary-${analysis.documentId}` ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>{copy.assistant.stopReply}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.assistant.readReply}</span>
                  </>
                )}
              </button>
            )}
          </div>
          <p className="mt-3 text-base sm:text-lg leading-relaxed text-[var(--text-primary)] max-w-4xl">
            {analysis.simpleSummary}
          </p>
        </div>

        {/* Explicit Instructions & Follow-Up Dates */}
        <div className="grid gap-8 py-6 border-b border-[var(--border-hairline)] high-contrast:border-b-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {copy.analysis.instructionsTitle}
              </h4>
            </div>

            {analysis.explicitInstructions.length === 0 ? (
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                {copy.analysis.noInstructions}
              </p>
            ) : (
              <ol className="mt-4 space-y-3">
                {analysis.explicitInstructions.map((item, idx) => (
                  <li
                    key={`${item.instruction}-${idx}`}
                    className="rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-subtle)] p-4"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-sm font-bold text-[var(--accent-primary)] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                          {item.category}
                        </p>
                        <p className="mt-1 text-base font-medium text-[var(--text-primary)]">
                          {item.instruction}
                        </p>
                        {item.sourceQuote && (
                          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                            {copy.analysis.sourceQuoteLabel}: &ldquo;{item.sourceQuote}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Follow-Up Dates */}
          <div>
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {copy.analysis.followUpTitle}
              </h4>
            </div>

            {analysis.followUpDates.length === 0 ? (
              <p className="mt-3 text-base text-[var(--text-secondary)]">
                {copy.analysis.noFollowUp}
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {analysis.followUpDates.map((item, idx) => (
                  <li
                    key={`${item.dateText}-${idx}`}
                    className="rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] p-4"
                  >
                    <p className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
                      {item.dateText}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.context}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Unclear or Unreadable Details */}
        <div className="py-6 border-b border-[var(--border-hairline)] high-contrast:border-b-2">
          <div className="rounded-xl border border-amber-300 high-contrast:border-2 high-contrast:border-[var(--border-strong)] bg-[var(--bg-amber-soft)] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-800 high-contrast:text-[var(--text-primary)]" aria-hidden="true" />
              <div className="w-full">
                <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {copy.analysis.unclearTitle}
                </h4>
                <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                  {analysis.unclearOrUnreadable.length > 0
                    ? copy.analysis.unclearLead
                    : copy.analysis.noUnclear}
                </p>

                {analysis.unclearOrUnreadable.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {analysis.unclearOrUnreadable.map((item, idx) => (
                      <li
                        key={`${item.item}-${idx}`}
                        className="rounded-lg border border-amber-200 high-contrast:border-2 high-contrast:border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4"
                      >
                        <p className="font-semibold text-[var(--text-primary)]">{item.item}</p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.reason}</p>
                        <p className="mt-2 text-sm font-semibold text-amber-900 high-contrast:text-[var(--text-primary)]">
                          {copy.analysis.confirmLabel}: {item.actionNeeded}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fact vs Uncertainty Boundary */}
        <div className="py-6 border-b border-[var(--border-hairline)] high-contrast:border-b-2">
          <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {copy.analysis.boundaryTitle}
          </h4>

          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-subtle)] p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 high-contrast:text-[var(--text-primary)] shrink-0" aria-hidden="true" />
                <h5 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {copy.analysis.explicitFactsTitle}
                </h5>
              </div>
              {analysis.explicitFacts.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {copy.analysis.noExplicitFacts}
                </p>
              ) : (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm sm:text-base text-[var(--text-primary)]">
                  {analysis.explicitFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-subtle)] p-5">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-amber-700 high-contrast:text-[var(--text-primary)] shrink-0" aria-hidden="true" />
                <h5 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {copy.analysis.uncertainTitle}
                </h5>
              </div>
              {analysis.uncertainOrMissingInfo.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  {copy.analysis.noUncertainInfo}
                </p>
              ) : (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm sm:text-base text-[var(--text-primary)]">
                  {analysis.uncertainOrMissingInfo.map((info, idx) => (
                    <li key={idx}>{info}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Suggested Doctor Questions */}
        {analysis.suggestedDoctorQuestions.length > 0 && (
          <div className="pt-6">
            <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {copy.analysis.doctorQuestionsTitle}
            </h4>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {analysis.suggestedDoctorQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] p-4"
                >
                  <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">{q}</p>
                  <button
                    type="button"
                    onClick={() => onAskQuestion(q)}
                    className="min-h-[40px] self-start inline-flex items-center gap-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] high-contrast:border-2 px-4 py-2 text-xs font-semibold text-[var(--accent-primary)] high-contrast:text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
                  >
                    <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.analysis.askButton}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-xs sm:text-sm text-[var(--text-muted)]">
          {analysis.disclaimer || copy.disclaimer.body}
        </p>
      </div>
    </section>
  );
};
