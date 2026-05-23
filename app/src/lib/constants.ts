import { Paths } from 'expo-file-system';
import { Platform } from 'react-native';

// Syncthing default folder on Android is /storage/emulated/0/Sync/
export const DEFAULT_TODO_PATH =
  Platform.OS === 'android'
    ? 'file:///storage/emulated/0/Sync/todo.txt'
    : `${Paths.document.uri}todo.txt`;

export const DEFAULT_DONE_PATH =
  Platform.OS === 'android'
    ? 'file:///storage/emulated/0/Sync/done.txt'
    : `${Paths.document.uri}done.txt`;

export const NOTIFICATION_CHANNEL_ID = 'todo-capture';
export const PERSISTENT_NOTIFICATION_IDENTIFIER = 'todo-capture-persistent';
export const NOTIFICATION_TASK_NAME = 'PERSISTENT_NOTIFICATION_TASK';
export const BACKGROUND_SYNC_TASK_NAME = 'BACKGROUND_SYNC_TASK';

export const SYNC_INTERVAL_MS = 30_000;
