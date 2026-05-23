import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { NOTIFICATION_TASK_NAME, PERSISTENT_NOTIFICATION_IDENTIFIER, NOTIFICATION_CHANNEL_ID } from '../lib/constants';
import { TodoItem } from '../types/todo';
import { format } from 'date-fns';

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: 'Quick Capture',
    importance: Notifications.AndroidImportance.LOW,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    showBadge: false,
    sound: null,
    vibrationPattern: null,
    enableLights: false,
  });
}

export async function postPersistentNotification(dueCount: number): Promise<void> {
  if (Platform.OS !== 'android') return;

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;

  const body = dueCount > 0
    ? `${dueCount} task${dueCount === 1 ? '' : 's'} due today`
    : 'Tap to capture a task';

  await Notifications.dismissNotificationAsync(PERSISTENT_NOTIFICATION_IDENTIFIER);
  await Notifications.scheduleNotificationAsync({
    identifier: PERSISTENT_NOTIFICATION_IDENTIFIER,
    content: {
      title: 'portable-todo',
      body,
      sticky: true,
      priority: Notifications.AndroidNotificationPriority.LOW,
      categoryIdentifier: 'todo-capture',
      data: { type: 'persistent-capture' },
    },
    trigger: null,
  });
}

export async function setupNotificationCategories(): Promise<void> {
  await Notifications.setNotificationCategoryAsync('todo-capture', [
    {
      identifier: 'ADD_TASK',
      buttonTitle: 'Add Task',
      options: { opensAppToForeground: true },
    },
  ]);
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export function getTodayDueCount(items: TodoItem[]): number {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  return items.filter(
    (item) => !item.completed && item.due !== undefined && item.due <= todayStr
  ).length;
}

// Define background task (must be called at module top level)
TaskManager.defineTask(NOTIFICATION_TASK_NAME, async () => {
  // Refresh due count in background — the actual work is done when the app is foregrounded
});
