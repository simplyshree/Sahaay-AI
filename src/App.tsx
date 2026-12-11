/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { ArrowRight, HeartHandshake, ShieldAlert, Upload } from 'lucide-react';
import { AccessibilityBar } from './components/AccessibilityBar';
import { AnalysisView } from './components/AnalysisView';
import { AssistantSection } from './components/AssistantSection';
import { DocumentUploadSection } from './components/DocumentUploadSection';
import { Header } from './components/Header';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { COPY } from './i18n/copy';
import type { ChatMessage, DocumentAnalysis, FontScale, Language } from './types/sahaay';

const HERO_IMAGE_SRC = '/src/assets/images/sahaay_hero_care_1796964494648.jpg';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState<boolean>(false);

  const { supported: ttsSupported, speakingId, speak, stop } = useSpeechSynthesis();
  const copy = COPY[language];

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language === 'hi' ? 'hi' : 'en';
    root.setAttribute('data-font-scale', fontScale);
    if (highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
  }, [language, fontScale, highContrast]);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectFile = (file: File | null) => {
    stop();
    setSelectedFile(file);
    setAnalyzeError(null);
    setAnalysis(null);
  };

  const handleAnalyzeDocument = async () => {
    if (!selectedFile || isAnalyzing) return;
    stop();
    setIsAnalyzing(true);
    setAnalyzeError(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 90000);

    try {
      const formData = new FormData();
      formData.append('document', selectedFile);
      formData.append('language', language);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => ({}))) as {
        analysis?: DocumentAnalysis;
        error?: string;
      };

      if (!response.ok || !data.analysis) {
        throw new Error(
          data.error ||
            (language === 'hi'
              ? 'दस्तावेज़ का विश्लेषण नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Unable to analyze the document. Please try again.')
        );
      }

      setAnalysis(data.analysis);
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? language === 'hi'
          ? 'दस्तावेज़ पढ़ने में बहुत अधिक समय लग रहा है। कृपया पुनः प्रयास करें।'
          : 'Analyzing the document took too long. Please try again.'
        : err instanceof Error
        ? err.message
        : language === 'hi'
        ? 'दस्तावेज़ का विश्लेषण करने में त्रुटि हुई।'
        : 'An error occurred while analyzing your document.';
      setAnalyzeError(message);
    } finally {
      window.clearTimeout(timeoutId);
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isChatLoading) return;

    stop();
    setChatError(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      language,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setIsChatLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question: trimmed,
          language,
          documentId: analysis?.documentId,
          analysisContext: analysis
            ? {
                documentType: analysis.documentType,
                simpleSummary: analysis.simpleSummary,
                explicitInstructions: analysis.explicitInstructions,
                followUpDates: analysis.followUpDates,
                unclearOrUnreadable: analysis.unclearOrUnreadable,
                explicitFacts: analysis.explicitFacts,
                uncertainOrMissingInfo: analysis.uncertainOrMissingInfo,
              }
            : null,
          history: messages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok || !data.answer) {
        throw new Error(
          data.error ||
            (language === 'hi'
              ? 'जवाब प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Unable to get a response right now. Please try again.')
        );
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        language,
        timestamp: new Date().toISOString(),
      };
      setMessages([...nextMessages, assistantMsg]);
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const message = isAbort
        ? language === 'hi'
          ? 'सहायक से जवाब आने में बहुत समय लग रहा है। कृपया पुनः प्रयास करें।'
          : 'The assistant took too long to respond. Please try again.'
        : err instanceof Error
        ? err.message
        : language === 'hi'
        ? 'सहायक से उत्तर लेने में समस्या हुई।'
        : 'Failed to reach the assistant. Please try again.';
      setChatError(message);
    } finally {
      window.clearTimeout(timeoutId);
      setIsChatLoading(false);
    }
  };

  const handleAskFromAnalysis = (question: string) => {
    scrollToSection('assistant-section');
    void handleSendMessage(question);
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[var(--accent-text)]"
      >
        Skip to main content
      </a>

      <Header copy={copy} onJumpToAssistant={() => scrollToSection('assistant-section')} />

      <AccessibilityBar
        copy={copy}
        language={language}
        onLanguageChange={(lang) => {
          stop();
          setLanguage(lang);
        }}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast((prev) => !prev)}
      />

      <main id="main-content" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section id="overview" className="py-10 sm:py-14">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-semibold text-[var(--accent-primary)] high-contrast:text-[var(--text-primary)]">
                {copy.hero.kicker}
              </p>

              <h1
                className="mt-3 font-display font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
              >
                {copy.hero.title}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {copy.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('upload-section')}
                  className="min-h-[52px] inline-flex items-center gap-2.5 rounded-lg bg-[var(--accent-primary)] px-7 py-3.5 text-base font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
                >
                  <Upload className="h-5 w-5" aria-hidden="true" />
                  <span>{copy.hero.primaryCta}</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('assistant-section')}
                  className="min-h-[52px] inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] high-contrast:border-2 bg-[var(--bg-canvas)] px-6 py-3.5 text-base font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-soft-blue)] transition-colors cursor-pointer"
                >
                  <span>{copy.hero.secondaryCta}</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-6 text-sm font-medium text-[var(--text-muted)]">
                {copy.hero.trustLine}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <figure className="h-full overflow-hidden rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)]">
                {!imageLoadFailed ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt={copy.hero.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImageLoadFailed(true)}
                    className="h-64 w-full object-cover sm:h-80 lg:h-full lg:min-h-[340px]"
                  />
                ) : (
                  <div className="flex h-64 w-full flex-col items-center justify-center gap-3 p-8 text-center sm:h-80 lg:h-full lg:min-h-[340px]">
                    <HeartHandshake className="h-12 w-12 text-[var(--accent-primary)]" aria-hidden="true" />
                    <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {copy.hero.imageCaption}
                    </p>
                  </div>
                )}
              </figure>
            </div>
          </div>

          {/* Medical Information Disclaimer */}
          <div
            role="note"
            className="mt-10 flex items-start gap-4 rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-soft-blue)] p-5 sm:p-6"
          >
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent-primary)] high-contrast:text-[var(--text-primary)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {copy.disclaimer.title}
              </h2>
              <p className="mt-1 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {copy.disclaimer.body}
              </p>
            </div>
          </div>
        </section>

        {/* 01. Upload & Analyze Section */}
        <DocumentUploadSection
          copy={copy}
          language={language}
          selectedFile={selectedFile}
          previewUrl={previewUrl}
          onSelectFile={handleSelectFile}
          onAnalyze={() => void handleAnalyzeDocument()}
          isAnalyzing={isAnalyzing}
          error={analyzeError}
          onClearError={() => setAnalyzeError(null)}
          analysis={analysis}
        />

        {/* Document Understanding Results */}
        {analysis && (
          <AnalysisView
            copy={copy}
            language={language}
            analysis={analysis}
            speakingId={speakingId}
            ttsSupported={ttsSupported}
            onSpeak={speak}
            onAskQuestion={handleAskFromAnalysis}
          />
        )}

        {/* 02. Multilingual AI Assistant */}
        <AssistantSection
          copy={copy}
          language={language}
          analysis={analysis}
          messages={messages}
          isLoading={isChatLoading}
          error={chatError}
          onSendMessage={(text) => void handleSendMessage(text)}
          onClearChat={() => {
            stop();
            setMessages([]);
            setChatError(null);
          }}
          speakingId={speakingId}
          ttsSupported={ttsSupported}
          onSpeak={speak}
        />

        {/* 03. Patient Safety Commitments */}
        <section
          id="safety-section"
          className="scroll-mt-8 py-12 border-t border-[var(--border-hairline)] high-contrast:border-t-2"
        >
          <div className="mb-8 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {copy.safety.sectionTitle}
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)]">
              {copy.safety.sectionSubtitle}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {copy.safety.rules.map((rule, index) => (
              <div
                key={rule.title}
                className="rounded-xl border border-[var(--border-hairline)] high-contrast:border-2 bg-[var(--bg-subtle)] p-6"
              >
                <p className="font-display text-sm font-bold text-[var(--accent-primary)] high-contrast:text-[var(--text-primary)] tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-[var(--text-primary)]">
                  {rule.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {rule.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] high-contrast:border-t-2 bg-[var(--bg-subtle)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-display text-sm font-bold text-[var(--text-primary)]">
            {copy.footer.tagline}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">{copy.footer.note}</p>
        </div>
      </footer>
    </div>
  );
}
