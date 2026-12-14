import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Daily reminder with a local notification: scheduled on the phone itself,
 * no server and no push token needed.
 */
const CHANNEL_ID = 'daily-reminder';

export const remindersSupported = Platform.OS !== 'web';

export function configureNotifications() {
  if (!remindersSupported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Asks for permission if needed. Returns false when the user said no. */
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleDailyReminder(
  hour: number,
  minute: number,
  content: { title: string; body: string },
): Promise<string | null> {
  if (!remindersSupported || !(await ensurePermission())) return null;

  if (Platform.OS === 'android') {
    // Android 8+ needs a channel; the user can then mute it in system settings.
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily reminder',
      // eslint-disable-next-line import/namespace -- re-exported from a .types file, the rule misses it
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  return Notifications.scheduleNotificationAsync({
    content,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
}

export async function cancelReminder(notificationId: string) {
  if (!remindersSupported) return;
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
