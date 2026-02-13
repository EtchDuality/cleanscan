import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { RegisteredProduct } from './productRegistry';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface MaintenanceNotification {
  productId: string;
  productName: string;
  type: 'due' | 'overdue' | 'end-of-life';
  dueDate: number;
  notificationId?: string;
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function scheduleMaintenanceNotification(
  product: RegisteredProduct
): Promise<string | null> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return null;

  const schedule = product.maintenanceSchedule;
  if (!schedule?.nextDueDate) return null;

  const now = Date.now();
  const dueDate = schedule.nextDueDate;
  const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

  // Don't schedule if overdue or due in less than 1 day
  if (daysUntilDue < 1) return null;

  const trigger =
    daysUntilDue === 1
      ? { seconds: 60 * 60 * 12 } // 12 hours for tomorrow
      : { date: new Date(dueDate - 24 * 60 * 60 * 1000) }; // 1 day before

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Maintenance Due: ${product.name}`,
        body: `${product.name} needs ${schedule.frequency} maintenance ${
          daysUntilDue === 1 ? 'tomorrow' : `in ${daysUntilDue} days`
        }`,
        data: {
          productId: product.id,
          type: 'due',
        },
        sound: true,
      },
      trigger,
    });

    return notificationId;
  } catch (error) {
    console.error('Failed to schedule notification:', error);
    return null;
  }
}

export async function scheduleOverdueNotification(
  product: RegisteredProduct
): Promise<string | null> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return null;

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `⚠️ Overdue Maintenance: ${product.name}`,
        body: `${product.name} is overdue for maintenance. Take action to prevent damage.`,
        data: {
          productId: product.id,
          type: 'overdue',
        },
        sound: true,
      },
      trigger: {
        seconds: 1,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Failed to schedule overdue notification:', error);
    return null;
  }
}

export async function scheduleEndOfLifeNotification(
  product: RegisteredProduct,
  percentLifeRemaining: number
): Promise<string | null> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) return null;

  // Only schedule if below 20% life remaining
  if (percentLifeRemaining > 20) return null;

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `📉 ${product.name} Approaching End of Life`,
        body: `Only ${Math.round(percentLifeRemaining)}% life remaining. Consider replacing soon.`,
        data: {
          productId: product.id,
          type: 'end-of-life',
        },
        sound: true,
      },
      trigger: {
        seconds: 1,
      },
    });

    return notificationId;
  } catch (error) {
    console.error('Failed to schedule end-of-life notification:', error);
    return null;
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error('Failed to cancel notification:', error);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel all notifications:', error);
  }
}

export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to get scheduled notifications:', error);
    return [];
  }
}
