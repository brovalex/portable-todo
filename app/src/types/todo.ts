export type Priority = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface TodoItem {
  id: string;
  raw: string;
  completed: boolean;
  completedDate?: string;
  priority?: Priority;
  creationDate?: string;
  text: string;
  projects: string[];
  contexts: string[];
  due?: string;
  threshold?: string;
  recurrence?: string;
  extensions: Record<string, string>;
  lineIndex: number;
}

export interface ParseResult {
  items: TodoItem[];
  rawLines: string[];
}

export interface AddTaskInput {
  text: string;
  priority?: Priority;
  creationDate?: string;
}

export interface KnownTokens {
  projects: string[];
  contexts: string[];
}

export interface SyncStatus {
  lastSyncedAt: number | null;
  isSyncing: boolean;
  error: string | null;
  source: 'file' | 'rest' | null;
}
