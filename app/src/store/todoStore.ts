import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { TodoItem, AddTaskInput, SyncStatus } from '../types/todo';
import {
  parseTodoFile,
  serializeTodoFile,
  buildTodoItem,
  completeTodoItem,
} from '../lib/parser';
import { syncRead, syncWrite } from '../lib/sync';
import { readFile, writeFile, appendLine } from '../lib/fileSystem';
import { useSettingsStore } from './settingsStore';

interface ActiveFilters {
  projects: string[];
  contexts: string[];
  search: string;
}

interface TodoStore {
  items: TodoItem[];
  rawLines: string[];
  doneItems: TodoItem[];
  syncStatus: SyncStatus;
  captureSheetOpen: boolean;
  activeFilters: ActiveFilters;

  loadFromFile: () => Promise<void>;
  loadDoneFile: () => Promise<void>;
  saveToFile: () => Promise<void>;

  addTask: (input: AddTaskInput) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  editTask: (id: string, patch: Partial<TodoItem>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  archiveCompleted: () => Promise<void>;

  syncWithRemote: () => Promise<void>;

  openCaptureSheet: () => void;
  closeCaptureSheet: () => void;
  setFilter: (filter: Partial<ActiveFilters>) => void;
  clearFilters: () => void;
}

export const useTodoStore = create<TodoStore>()(
  subscribeWithSelector((set, get) => ({
    items: [],
    rawLines: [],
    doneItems: [],
    syncStatus: { lastSyncedAt: null, isSyncing: false, error: null, source: null },
    captureSheetOpen: false,
    activeFilters: { projects: [], contexts: [], search: '' },

    loadFromFile: async () => {
      const settings = useSettingsStore.getState();
      set((s) => ({ syncStatus: { ...s.syncStatus, isSyncing: true, error: null } }));
      try {
        const result = await syncRead({
          todoFilePath: settings.todoFilePath,
          serverUrl: settings.serverUrl,
          serverApiKey: settings.serverApiKey,
        });
        if (result.source === 'none') {
          set((s) => ({
            syncStatus: { ...s.syncStatus, isSyncing: false, error: result.error, source: null },
          }));
          return;
        }
        const { items, rawLines } = parseTodoFile(result.content);
        set({
          items,
          rawLines,
          syncStatus: { lastSyncedAt: Date.now(), isSyncing: false, error: null, source: result.source },
        });
      } catch (err) {
        set((s) => ({
          syncStatus: { ...s.syncStatus, isSyncing: false, error: String(err) },
        }));
      }
    },

    loadDoneFile: async () => {
      const settings = useSettingsStore.getState();
      const content = await readFile(settings.doneFilePath);
      if (!content) return;
      const { items } = parseTodoFile(content);
      set({ doneItems: items });
    },

    saveToFile: async () => {
      const { items, rawLines } = get();
      const settings = useSettingsStore.getState();
      const content = serializeTodoFile(items, rawLines);
      await syncWrite(content, {
        todoFilePath: settings.todoFilePath,
        serverUrl: settings.serverUrl,
        serverApiKey: settings.serverApiKey,
      });
    },

    addTask: async (input) => {
      const { items, rawLines } = get();
      const newItem = buildTodoItem(input, rawLines.length);
      const newRawLines = [...rawLines, ''];
      set({ items: [...items, newItem], rawLines: newRawLines });
      await get().saveToFile();
    },

    completeTask: async (id) => {
      const { items } = get();
      const updated = items.map((item) =>
        item.id === id ? completeTodoItem(item) : item
      );
      set({ items: updated });
      await get().saveToFile();
    },

    editTask: async (id, patch) => {
      const { items } = get();
      const updated = items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );
      set({ items: updated });
      await get().saveToFile();
    },

    deleteTask: async (id) => {
      const { items, rawLines } = get();
      const target = items.find((i) => i.id === id);
      const newItems = items.filter((i) => i.id !== id);
      // Remove the raw line too
      const newRawLines = target
        ? rawLines.filter((_, idx) => idx !== target.lineIndex)
        : rawLines;
      // Re-index
      const reindexed = newItems.map((item) => ({
        ...item,
        lineIndex: item.lineIndex > (target?.lineIndex ?? Infinity)
          ? item.lineIndex - 1
          : item.lineIndex,
      }));
      set({ items: reindexed, rawLines: newRawLines });
      await get().saveToFile();
    },

    archiveCompleted: async () => {
      const { items, rawLines } = get();
      const settings = useSettingsStore.getState();
      const completed = items.filter((i) => i.completed);
      const active = items.filter((i) => !i.completed);

      if (completed.length === 0) return;

      // Append to done.txt
      for (const item of completed) {
        const { serializeLine } = await import('../lib/parser');
        await appendLine(settings.doneFilePath, serializeLine(item));
      }

      // Rebuild rawLines without completed items
      const completedIndices = new Set(completed.map((i) => i.lineIndex));
      const newRawLines = rawLines.filter((_, idx) => !completedIndices.has(idx));
      const reindexed = active.map((item, i) => ({ ...item, lineIndex: i }));

      set({ items: reindexed, rawLines: newRawLines });
      await get().saveToFile();
    },

    syncWithRemote: async () => {
      await get().loadFromFile();
    },

    openCaptureSheet: () => set({ captureSheetOpen: true }),
    closeCaptureSheet: () => set({ captureSheetOpen: false }),

    setFilter: (filter) =>
      set((s) => ({ activeFilters: { ...s.activeFilters, ...filter } })),
    clearFilters: () =>
      set({ activeFilters: { projects: [], contexts: [], search: '' } }),
  }))
);
