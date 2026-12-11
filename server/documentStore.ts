import crypto from 'node:crypto';

export interface StoredDocument {
  id: string;
  buffer: Buffer;
  mimeType: string;
  fileName: string;
  createdAt: number;
}

const MAX_ITEMS = 50;
const TTL_MS = 60 * 60 * 1000; // 1 hour

const store = new Map<string, StoredDocument>();

function pruneExpired(): void {
  const now = Date.now();
  for (const [key, doc] of store.entries()) {
    if (now - doc.createdAt > TTL_MS) {
      store.delete(key);
    }
  }
  while (store.size >= MAX_ITEMS) {
    const oldestKey = store.keys().next().value;
    if (!oldestKey) break;
    store.delete(oldestKey);
  }
}

export function saveDocument(buffer: Buffer, mimeType: string, fileName: string): StoredDocument {
  pruneExpired();
  const id = crypto.randomUUID();
  const entry: StoredDocument = {
    id,
    buffer,
    mimeType,
    fileName,
    createdAt: Date.now(),
  };
  store.set(id, entry);
  return entry;
}

export function getDocument(id: string): StoredDocument | undefined {
  const entry = store.get(id);
  if (!entry) return undefined;
  if (Date.now() - entry.createdAt > TTL_MS) {
    store.delete(id);
    return undefined;
  }
  return entry;
}
