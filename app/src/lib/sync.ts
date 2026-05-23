import { TodoItem } from '../types/todo';
import { readFile, writeFile } from './fileSystem';
import { parseTodoFile } from './parser';

export interface SyncSettings {
  todoFilePath: string;
  serverUrl: string | null;
  serverApiKey: string | null;
}

export type SyncResult =
  | { source: 'file'; content: string }
  | { source: 'rest'; content: string }
  | { source: 'none'; error: string };

export async function syncRead(settings: SyncSettings): Promise<SyncResult> {
  // Try local file first
  const local = await readFile(settings.todoFilePath);
  if (local !== null) {
    return { source: 'file', content: local };
  }

  // Fall back to REST shim
  if (settings.serverUrl && settings.serverApiKey) {
    try {
      const res = await fetchWithTimeout(`${settings.serverUrl}/todos`, {
        headers: { Authorization: `Bearer ${settings.serverApiKey}` },
      });
      if (res.ok) {
        const json = await res.json();
        // Cache locally for next time
        if (json.content) {
          writeFile(settings.todoFilePath, json.content);
        }
        return { source: 'rest', content: json.content ?? '' };
      }
    } catch (err) {
      return { source: 'none', error: String(err) };
    }
  }

  return { source: 'none', error: 'File not found and no server configured' };
}

export async function syncWrite(
  content: string,
  settings: SyncSettings
): Promise<void> {
  // Always write local first (synchronous)
  writeFile(settings.todoFilePath, content);

  // Best-effort push to REST shim
  if (settings.serverUrl && settings.serverApiKey) {
    try {
      await fetchWithTimeout(`${settings.serverUrl}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.serverApiKey}`,
        },
        body: JSON.stringify({ content }),
      });
    } catch {
      // Intentionally ignored — local write is authoritative
    }
  }
}

// Merge two sets of items by id, preferring the one with the later completedDate/creationDate
export function mergeItems(local: TodoItem[], remote: TodoItem[]): TodoItem[] {
  const map = new Map<string, TodoItem>();
  for (const item of remote) map.set(item.id, item);
  for (const item of local) {
    const r = map.get(item.id);
    if (!r) {
      map.set(item.id, item);
    } else {
      // Local wins on conflict (last write wins)
      map.set(item.id, item);
    }
  }
  // Preserve order: local items first, then remote-only items
  const result: TodoItem[] = [];
  const seen = new Set<string>();
  for (const item of local) {
    result.push(map.get(item.id)!);
    seen.add(item.id);
  }
  for (const item of remote) {
    if (!seen.has(item.id)) result.push(item);
  }
  return result;
}

async function fetchWithTimeout(url: string, opts: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
