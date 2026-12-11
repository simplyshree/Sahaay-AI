export type Language = 'en' | 'hi';

export type FontScale = 'normal' | 'large' | 'xlarge';

export interface ExplicitInstruction {
  instruction: string;
  category: string;
  sourceQuote?: string;
}

export interface FollowUpDate {
  dateText: string;
  context: string;
}

export interface UnclearItem {
  item: string;
  reason: string;
  actionNeeded: string;
}

export interface DocumentAnalysis {
  documentId: string;
  fileName: string;
  mimeType: string;
  documentType: string;
  language: Language;
  simpleSummary: string;
  explicitInstructions: ExplicitInstruction[];
  followUpDates: FollowUpDate[];
  unclearOrUnreadable: UnclearItem[];
  explicitFacts: string[];
  uncertainOrMissingInfo: string[];
  suggestedDoctorQuestions: string[];
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: Language;
  timestamp: string;
  isError?: boolean;
}
