import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { getDocument, saveDocument } from '../documentStore.ts';
import { analyzeMedicalDocument, askAssistant, GeminiServiceError } from '../geminiService.ts';
import type { ChatMessage, DocumentAnalysis, Language } from '../../src/types/sahaay.ts';

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/png',
  'application/octet-stream',
]);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);

function resolveCanonicalMimeType(rawMimeType: string, originalName: string): string | null {
  const mime = (rawMimeType || '').toLowerCase();
  const ext = path.extname(originalName || '').toLowerCase();

  if (mime === 'application/pdf' || (ext === '.pdf' && (mime === '' || mime === 'application/octet-stream'))) {
    return 'application/pdf';
  }
  if (
    mime === 'image/jpeg' ||
    mime === 'image/jpg' ||
    mime === 'image/pjpeg' ||
    ((ext === '.jpg' || ext === '.jpeg') && (mime === '' || mime === 'application/octet-stream'))
  ) {
    return 'image/jpeg';
  }
  if (mime === 'image/png' || (ext === '.png' && (mime === '' || mime === 'application/octet-stream'))) {
    return 'image/png';
  }
  return null;
}

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'application/pdf') {
    // %PDF-
    return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
  }
  if (mimeType === 'image/png') {
    // 89 50 4E 47
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    // FF D8 FF
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.has(ext);
    const hasAllowedMime = mime === '' || ALLOWED_MIME_TYPES.has(mime);
    const canonical = resolveCanonicalMimeType(mime, file.originalname || '');

    if (!hasAllowedExt || !hasAllowedMime || !canonical) {
      cb(new Error('INVALID_FILE_TYPE'));
      return;
    }
    cb(null, true);
  },
});

function parseLanguage(value: unknown): Language {
  return value === 'hi' ? 'hi' : 'en';
}

export const apiRouter = express.Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

apiRouter.post('/analyze', (req, res) => {
  upload.single('document')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError) {
        if (uploadErr.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({
            error: 'The uploaded file is too large. Please upload a PDF, JPG, or PNG file under 15 MB.',
            code: 'FILE_TOO_LARGE',
          });
          return;
        }
        res.status(400).json({
          error: `File upload failed: ${uploadErr.message}`,
          code: 'UPLOAD_ERROR',
        });
        return;
      }
      if (uploadErr instanceof Error && uploadErr.message === 'INVALID_FILE_TYPE') {
        res.status(400).json({
          error: 'Unsupported file format. Please upload only PDF, JPG, or PNG medical documents.',
          code: 'INVALID_FILE_TYPE',
        });
        return;
      }
      res.status(400).json({
        error: 'Unable to read the uploaded file. Please try selecting it again.',
        code: 'UPLOAD_ERROR',
      });
      return;
    }

    const file = req.file;
    if (!file || !file.buffer || file.buffer.length === 0) {
      res.status(400).json({
        error: 'No document file was provided or the file is empty. Please select a valid PDF, JPG, or PNG file.',
        code: 'MISSING_FILE',
      });
      return;
    }

    const canonicalMimeType = resolveCanonicalMimeType(file.mimetype, file.originalname || '');
    if (!canonicalMimeType || !matchesMagicBytes(file.buffer, canonicalMimeType)) {
      res.status(400).json({
        error: 'The file content does not match a valid PDF, JPG, or PNG document.',
        code: 'CORRUPT_OR_MISMATCHED_FILE',
      });
      return;
    }

    const language = parseLanguage(req.body?.language);
    const safeName = path.basename(file.originalname || 'document').slice(0, 140);

    try {
      const stored = saveDocument(file.buffer, canonicalMimeType, safeName);
      const analysis = await analyzeMedicalDocument({
        documentId: stored.id,
        buffer: stored.buffer,
        mimeType: stored.mimeType,
        fileName: stored.fileName,
        language,
      });
      res.json({ analysis });
    } catch (err) {
      if (err instanceof GeminiServiceError) {
        res.status(err.status).json({ error: err.message, code: err.code });
        return;
      }
      console.error('Analyze route error:', err);
      res.status(500).json({
        error: 'An unexpected error occurred while analyzing your document. Please try again.',
        code: 'INTERNAL_ERROR',
      });
    }
  });
});

apiRouter.post('/chat', async (req, res) => {
  try {
    const body = req.body as {
      question?: unknown;
      language?: unknown;
      documentId?: unknown;
      analysisContext?: unknown;
      history?: unknown;
    };

    if (typeof body?.question !== 'string' || body.question.trim().length === 0) {
      res.status(400).json({
        error: 'Please enter a question before sending.',
        code: 'EMPTY_QUESTION',
      });
      return;
    }

    const question = body.question.trim();
    if (question.length > 2000) {
      res.status(400).json({
        error: 'Your question is too long. Please keep it under 2,000 characters.',
        code: 'QUESTION_TOO_LONG',
      });
      return;
    }

    const language = parseLanguage(body.language);
    const documentId = typeof body.documentId === 'string' ? body.documentId.trim() : '';
    const storedDoc = documentId ? getDocument(documentId) : undefined;

    const analysisContext =
      body.analysisContext && typeof body.analysisContext === 'object'
        ? (body.analysisContext as Partial<DocumentAnalysis>)
        : null;

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory: Array<Pick<ChatMessage, 'role' | 'content'>> = rawHistory
      .filter(
        (item): item is { role: 'user' | 'assistant'; content: string } =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as { role?: unknown }).role === 'user' || (item as { role?: unknown }).role === 'assistant') &&
          typeof (item as { content?: unknown }).content === 'string'
      )
      .slice(-10)
      .map((item) => ({
        role: item.role,
        content: item.content.slice(0, 2000),
      }));

    const answer = await askAssistant({
      question,
      language,
      document: storedDoc
        ? {
            buffer: storedDoc.buffer,
            mimeType: storedDoc.mimeType,
            fileName: storedDoc.fileName,
          }
        : undefined,
      analysisContext,
      history: safeHistory,
    });

    res.json({ answer });
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    console.error('Chat route error:', err);
    res.status(500).json({
      error: 'An unexpected error occurred while generating a response. Please try again.',
      code: 'INTERNAL_ERROR',
    });
  }
});
