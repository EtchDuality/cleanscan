import { useState, useEffect, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import {
  requestNotificationPermissions,
  scheduleMaintenanceNotification,
  scheduleOverdueNotification,
  scheduleEndOfLifeNotification,
  cancelNotification,
  cancelAllNotifications,
  getScheduledNotifications,
} from '@/services/notifications';
import { RegisteredProduct, calculateLifecycleValue } from '@/services/productRegistry';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_ENABLED_KEY = '@cleanscan_notifications_enabled';
const NOTIFICATION_IDS_KEY = '@cleanscan_notification_ids';

interface NotificationIds {
  [productId: string]: string[];
}

export function useNotifications() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationIds, setNotificationIds] = useState<NotificationIds>({});

  useEffect(() => {
    loadSettings();
    checkPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      const enabled = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
      const ids = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      
      setIsEnabled(enabled === 'true');
      if (ids) {
        setNotificationIds(JSON.parse(ids));
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPermissions = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      console.error('Failed to check permissions:', error);
    }
  };

  const enableNotifications = async (): Promise<boolean> => {
    const granted = await requestNotificationPermissions();
    if (granted) {
      setHasPermission(true);
      setIsEnabled(true);
      await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'true');
      return true;
    }
    return false;
  };

  const disableNotifications = async () => {
    setIsEnabled(false);
    await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'false');
    await cancelAllNotifications();
    setNotificationIds({});
    await AsyncStorage.removeItem(NOTIFICATION_IDS_KEY);
  };

  const scheduleProductNotifications = async (product: RegisteredProduct) => {
    if (!isEnabled || !hasPermission) return;

    // Cancel existing notifications for this product
    await cancelProductNotifications(product.id);

    const ids: string[] = [];

    // Schedule maintenance notification
    const maintenanceId = await scheduleMaintenanceNotification(product);
    if (maintenanceId) ids.push(maintenanceId);

    // Check if overdue
    const now = Date.now();
    if (product.maintenanceSchedule?.nextDueDate && product.maintenanceSchedule.nextDueDate < now) {
      const overdueId = await scheduleOverdueNotification(product);
      if (overdueId) ids.push(overdueId);
    }

    // Check lifecycle
    const lifecycle = calculateLifecycleValue(product);
    if (lifecycle.percentLifeRemaining < 20) {
      const eolId = await scheduleEndOfLifeNotification(product, lifecycle.percentLifeRemaining);
      if (eolId) ids.push(eolId);
    }

    // Store notification IDs
    if (ids.length > 0) {
      const updated = { ...notificationIds, [product.id]: ids };
      setNotificationIds(updated);
      await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(updated));
    }
  };

  const cancelProductNotifications = async (productId: string) => {
    const ids = notificationIds[productId];
    if (ids && ids.length > 0) {
      await Promise.all(ids.map(id => cancelNotification(id)));
      
      const updated = { ...notificationIds };
      delete updated[productId];
      setNotificationIds(updated);
      await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(updated));
    }
  };

  const refreshAllNotifications = async (products: RegisteredProduct[]) => {
    if (!isEnabled || !hasPermission) return;

    await cancelAllNotifications();
    setNotificationIds({});

    for (const product of products) {
      await scheduleProductNotifications(product);
    }
  };

  return {
    isEnabled,
    hasPermission,
    isLoading,
    enableNotifications,
    disableNotifications,
    scheduleProductNotifications,
    cancelProductNotifications,
    refreshAllNotifications,
  };
}
