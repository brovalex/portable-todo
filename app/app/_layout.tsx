import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { AppState, AppStateStatus, Linking } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import {
  setupNotificationChannel,
  setupNotificationCategories,
  requestNotificationPermissions,
  postPersistentNotification,
  getTodayDueCount,
} from '../src/tasks/notificationTask';
import { useTodoStore } from '../src/store/todoStore';

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: false,
    shouldShowList: false,
  }),
});

export default function RootLayout() {
  const loadFromFile = useTodoStore((s) => s.loadFromFile);
  const items = useTodoStore((s) => s.items);
  const openCaptureSheet = useTodoStore((s) => s.openCaptureSheet);

  useEffect(() => {
    (async () => {
      await setupNotificationChannel();
      await setupNotificationCategories();
      await requestNotificationPermissions();
      await loadFromFile();
      await SplashScreen.hideAsync();
    })();
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      postPersistentNotification(getTodayDueCount(items));
    }
  }, [items]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'background' || state === 'inactive') {
        postPersistentNotification(getTodayDueCount(items));
      }
    });
    return () => sub.remove();
  }, [items]);

  useEffect(() => {
    const handleUrl = (url: string) => {
      if (url.includes('capture')) openCaptureSheet();
    };
    const sub = Linking.addEventListener('url', (event) => handleUrl(event.url));
    Linking.getInitialURL().then((url) => { if (url) handleUrl(url); });
    return () => sub.remove();
  }, [openCaptureSheet]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const actionId = response.actionIdentifier;
      if (
        actionId === 'ADD_TASK' ||
        actionId === Notifications.DEFAULT_ACTION_IDENTIFIER
      ) {
        openCaptureSheet();
      }
    });
    return () => sub.remove();
  }, [openCaptureSheet]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
