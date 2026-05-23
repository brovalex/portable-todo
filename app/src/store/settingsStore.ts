import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_TODO_PATH,
  DEFAULT_DONE_PATH,
  SYNC_INTERVAL_MS,
  NOTIFICATION_CHANNEL_ID,
} from '../lib/constants';

interface SettingsStore {
  todoFilePath: string;
  doneFilePath: string;
  serverUrl: string | null;
  serverApiKey: string | null;
  syncIntervalMs: number;
  notificationChannelId: string;

  setTodoFilePath: (path: string) => void;
  setDoneFilePath: (path: string) => void;
  setServerUrl: (url: string | null) => void;
  setServerApiKey: (key: string | null) => void;
  setSyncInterval: (ms: number) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      todoFilePath: DEFAULT_TODO_PATH,
      doneFilePath: DEFAULT_DONE_PATH,
      serverUrl: null,
      serverApiKey: null,
      syncIntervalMs: SYNC_INTERVAL_MS,
      notificationChannelId: NOTIFICATION_CHANNEL_ID,

      setTodoFilePath: (path) => set({ todoFilePath: path }),
      setDoneFilePath: (path) => set({ doneFilePath: path }),
      setServerUrl: (url) => set({ serverUrl: url }),
      setServerApiKey: (key) => set({ serverApiKey: key }),
      setSyncInterval: (ms) => set({ syncIntervalMs: ms }),
    }),
    {
      name: 'portable-todo-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
