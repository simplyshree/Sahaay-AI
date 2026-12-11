import { GoogleGenAI, Type, type GenerateContentResponse } from '@google/genai';
import type { ChatMessage, DocumentAnalysis, Language } from '../src/types/sahaay.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server. Please add a valid Gemini API key in Settings > Secrets.',
      500,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class GeminiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.status = status;
    this.code = code;
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number })?.status;
      const isTransient =
        status === 503 ||
        status === 500 ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ETIMEDOUT') ||
        msg.includes('ECONNRESET') ||
        msg.includes('fetch failed');
      if (!isTransient || attempt === retries) {
        throw mapGeminiError(err);
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
    }
  }
  throw mapGeminiError(lastError);
}

function mapGeminiError(err: unknown): GeminiServiceError {
  if (err instanceof GeminiServiceError) return err;
  const raw = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;

  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || status === 403 || raw.includes('403')) {
    return new GeminiServiceError(
      'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      403,
      'API_KEY_INVALID'
    );
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || status === 429 || raw.includes('429')) {
    return new GeminiServiceError(
      'Gemini API rate limit reached. Please wait a moment and try again.',
      429,
      'RESOURCE_EXHAUSTED'
    );
  }
  if (raw.includes('NOT_FOUND') || status === 404 || raw.includes('404')) {
    return new GeminiServiceError(
      'The configured Gemini model could not be found. Please check model availability.',
      404,
      'MODEL_NOT_FOUND'
    );
  }
  if (
    raw.includes('INVALID_ARGUMENT') ||
    raw.includes('FAILED_PRECONDITION') ||
    status === 400 ||
    raw.toLowerCase().includes('password') ||
    raw.toLowerCase().includes('unable to process input image') ||
    raw.toLowerCase().includes('document has no pages')
  ) {
    return new GeminiServiceError(
      'The uploaded PDF or image could not be processed by Gemini (it may be corrupted, empty, or password-protected). Please upload a clear, unencrypted PDF, JPG, or PNG.',
      400,
      'UNREADABLE_DOCUMENT'
    );
  }
  if (
    raw.includes('ETIMEDOUT') ||
    raw.includes('ECONNRESET') ||
    raw.includes('ENOTFOUND') ||
    raw.includes('fetch failed')
  ) {
    return new GeminiServiceError(
      'Could not reach the Gemini service due to a temporary network issue. Please try again.',
      504,
      'NETWORK_ERROR'
    );
  }
  return new GeminiServiceError(
    'Unable to process the request with Gemini right now. Please try again in a moment.',
    502,
    'UPSTREAM_ERROR'
  );
}

const SAFETY_SYSTEM_RULES = `You are Sahaay AI, an accessible multilingual healthcare information assistant designed for patients, senior citizens, and people with disabilities in India.

STRICT SAFETY AND ACCURACY RULES (NEVER VIOLATE):
1. You are strictly an informational and accessibility tool, NOT a doctor, diagnostic system, or treatment recommender.
2. NEVER diagnose a disease or medical condition.
3. NEVER prescribe medicines or recommend starting, stopping, or changing medication doses.
4. NEVER invent, guess, or extrapolate missing test values, medicine names, dosages, timings, or medical instructions.
5. NEVER present uncertain, smudged, cropped, or illegible handwriting as certain fact.
6. Clearly distinguish between:
   - Information EXPLICITLY printed or written clearly in the document.
   - Information that is UNCLEAR, UNREADABLE, INCOMPLETE, or NOT MENTIONED.
7. Whenever a medication name, strength, dosage, timing, lab unit, or instruction is unclear or partially illegible, explicitly tell the user to confirm it with their doctor or pharmacist.
8. Use very clear, short, respectful sentences. Avoid complex medical jargon; if a medical term appears in the document, explain what the document says in everyday language without giving medical advice.`;

function languageInstruction(language: Language): string {
  if (language === 'hi') {
    return 'Write all explanatory text, summaries, categories, questions, and answers in simple, polite everyday Hindi (Devanagari script, using respectful "आप"). Keep medical names or exact printed quotes in their original script inside parentheses if helpful, and keep sentences short and easy for senior citizens to read or hear via text-to-speech.';
  }
  return 'Write all explanatory text, summaries, categories, questions, and answers in simple, clear, everyday Indian English. Keep sentences short and easy for senior citizens and people with disabilities to read or hear via text-to-speech.';
}

export interface AnalyzeParams {
  documentId: string;
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  language: Language;
}

export async function analyzeMedicalDocument(params: AnalyzeParams): Promise<DocumentAnalysis> {
  const ai = getClient();
  const base64Data = params.buffer.toString('base64');

  const prompt = `Analyze the attached medical document (${params.fileName}).
${languageInstruction(params.language)}

Extract ONLY what is visible in the document:
- Identify the type of document (e.g., Prescription, Lab Test Report, Discharge Summary, Referral Note, Medical Bill, or Unclear/Non-medical Document if not medical).
- Write a simpleSummary in 3 to 6 short, clear sentences explaining what this document is and what it contains overall.
- List explicitInstructions ONLY if instructions are explicitly written in the document (e.g., rest, diet, test prep, medicine schedule written verbatim — NEVER invent or modify doses, and if any part of an instruction is hard to read, note it as unclear instead).
- List followUpDates ONLY if specific dates, days, or follow-up timeframes are explicitly written in the document. If none are mentioned, return an empty array.
- List unclearOrUnreadable for any handwritten words, faded stamps, cut-off edges, ambiguous dosages, or unreadable lab values. Explicitly state what is unclear and advise confirming with a doctor or pharmacist.
- List explicitFacts: short bullet statements that are 100% clearly present in the document.
- List uncertainOrMissingInfo: short bullet statements explaining what is uncertain, hard to verify, or missing (e.g., missing doctor signature, unreadable strength, no follow-up date written).
- Provide 3 to 4 practical, safe suggestedDoctorQuestions the patient could ask their doctor at their next visit based strictly on what is in this document.`;

  const response: GenerateContentResponse = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.mimeType,
              data: base64Data,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: SAFETY_SYSTEM_RULES,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: {
              type: Type.STRING,
              description: 'Type of medical document identified.',
            },
            simpleSummary: {
              type: Type.STRING,
              description: 'Plain-language summary in short, clear sentences.',
            },
            explicitInstructions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  instruction: { type: Type.STRING },
                  category: { type: Type.STRING },
                  sourceQuote: { type: Type.STRING },
                },
                required: ['instruction', 'category'],
              },
            },
            followUpDates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dateText: { type: Type.STRING },
                  context: { type: Type.STRING },
                },
                required: ['dateText', 'context'],
              },
            },
            unclearOrUnreadable: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  actionNeeded: { type: Type.STRING },
                },
                required: ['item', 'reason', 'actionNeeded'],
              },
            },
            explicitFacts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            uncertainOrMissingInfo: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestedDoctorQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'documentType',
            'simpleSummary',
            'explicitInstructions',
            'followUpDates',
            'unclearOrUnreadable',
            'explicitFacts',
            'uncertainOrMissingInfo',
            'suggestedDoctorQuestions',
          ],
        },
      },
    })
  );

  const blockReason = response.promptFeedback?.blockReason;
  const finishReason = response.candidates?.[0]?.finishReason;
  const rawText = (response.text ?? '').trim();
  if (!rawText) {
    if (blockReason || finishReason === 'SAFETY') {
      throw new GeminiServiceError(
        'Gemini could not generate a summary for this document due to content safety filters. Please try uploading a clearer medical page.',
        422,
        'RESPONSE_BLOCKED'
      );
    }
    throw new GeminiServiceError(
      'Gemini returned an empty response while analyzing the document. Please try again.',
      502,
      'EMPTY_RESPONSE'
    );
  }

  let parsed: Omit<DocumentAnalysis, 'documentId' | 'fileName' | 'mimeType' | 'language' | 'disclaimer'>;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new GeminiServiceError(
      'Unable to parse the structured document analysis. Please try analyzing the document again.',
      502,
      'INVALID_JSON'
    );
  }

  const disclaimer =
    params.language === 'hi'
      ? 'अस्वीकरण: सहाय AI केवल जानकारी और सुगमता के लिए है। यह किसी बीमारी का निदान नहीं करता, दवा नहीं लिखता, और डॉक्टर की सलाह का विकल्प नहीं है। किसी भी अस्पष्ट जानकारी की पुष्टि अपने डॉक्टर या फार्मासिस्ट से ज़रूर करें।'
      : 'Disclaimer: Sahaay AI is an informational and accessibility tool only. It does not diagnose conditions, prescribe medicines, or replace professional medical advice. Always confirm unclear details with your doctor or pharmacist.';

  return {
    documentId: params.documentId,
    fileName: params.fileName,
    mimeType: params.mimeType,
    language: params.language,
    documentType: parsed.documentType || (params.language === 'hi' ? 'चिकित्सा दस्तावेज़' : 'Medical Document'),
    simpleSummary: parsed.simpleSummary || '',
    explicitInstructions: Array.isArray(parsed.explicitInstructions) ? parsed.explicitInstructions : [],
    followUpDates: Array.isArray(parsed.followUpDates) ? parsed.followUpDates : [],
    unclearOrUnreadable: Array.isArray(parsed.unclearOrUnreadable) ? parsed.unclearOrUnreadable : [],
    explicitFacts: Array.isArray(parsed.explicitFacts) ? parsed.explicitFacts : [],
    uncertainOrMissingInfo: Array.isArray(parsed.uncertainOrMissingInfo) ? parsed.uncertainOrMissingInfo : [],
    suggestedDoctorQuestions: Array.isArray(parsed.suggestedDoctorQuestions)
      ? parsed.suggestedDoctorQuestions
      : [],
    disclaimer,
  };
}

export interface AskAssistantParams {
  question: string;
  language: Language;
  document?: {
    buffer: Buffer;
    mimeType: string;
    fileName: string;
  };
  analysisContext?: Partial<DocumentAnalysis> | null;
  history?: Array<Pick<ChatMessage, 'role' | 'content'>>;
}

export async function askAssistant(params: AskAssistantParams): Promise<string> {
  const ai = getClient();

  const historyLines = (params.history ?? [])
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const contextSummary = params.analysisContext
    ? `Previously extracted document summary (for reference only, verify against attached document if present):
Document Type: ${params.analysisContext.documentType ?? 'Unknown'}
Summary: ${params.analysisContext.simpleSummary ?? ''}
Explicit Instructions: ${JSON.stringify(params.analysisContext.explicitInstructions ?? [])}
Follow-Up Dates: ${JSON.stringify(params.analysisContext.followUpDates ?? [])}
Unclear Items: ${JSON.stringify(params.analysisContext.unclearOrUnreadable ?? [])}
Clearly Present Facts: ${JSON.stringify(params.analysisContext.explicitFacts ?? [])}
Uncertain or Missing Info: ${JSON.stringify(params.analysisContext.uncertainOrMissingInfo ?? [])}`
    : 'No medical document has been uploaded yet in this conversation.';

  const userPrompt = `${languageInstruction(params.language)}

${contextSummary}

${historyLines ? `Recent conversation:\n${historyLines}\n` : ''}
User's current question:
"${params.question}"

INSTRUCTIONS FOR YOUR RESPONSE:
- Answer in short, clear, caring sentences (max 4-6 short paragraphs or simple numbered points).
- Use plain text only: do NOT use markdown syntax such as **bold asterisks**, *italics*, or # headings so the text reads cleanly and works well with voice read-aloud.
- If no document is uploaded and the user asks about "this document" or specific instructions/medicines, politely tell them to upload their PDF, JPG, or PNG medical document above so you can read it accurately, and never invent answers.
- If a document IS provided, ground every statement strictly in what is visible in the document. Clearly separate what the document explicitly says from anything that is unclear or missing.
- If the user specifically asks to answer in Hindi or English in their question, follow their request; otherwise respond in ${params.language === 'hi' ? 'simple Hindi (Devanagari)' : 'simple English'}.
- Never diagnose, prescribe, or suggest changing doses. Remind the user to confirm unclear medication names, dosages, or instructions with their doctor or healthcare professional.`;

  const parts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];

  if (params.document) {
    parts.push({
      inlineData: {
        mimeType: params.document.mimeType,
        data: params.document.buffer.toString('base64'),
      },
    });
  }
  parts.push({ text: userPrompt });

  const response: GenerateContentResponse = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        systemInstruction: SAFETY_SYSTEM_RULES,
      },
    })
  );

  const blockReason = response.promptFeedback?.blockReason;
  const finishReason = response.candidates?.[0]?.finishReason;
  const answer = (response.text ?? '').trim();
  if (!answer) {
    if (blockReason || finishReason === 'SAFETY') {
      throw new GeminiServiceError(
        'Gemini could not answer that question due to safety restrictions. Please rephrase your question around the uploaded document.',
        422,
        'RESPONSE_BLOCKED'
      );
    }
    throw new GeminiServiceError(
      'Gemini returned an empty response. Please try asking your question again.',
      502,
      'EMPTY_RESPONSE'
    );
  }
  return answer;
}
