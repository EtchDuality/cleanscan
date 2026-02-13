import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { analytics } from '@/services/analytics';

const LAST_SCAN_KEY = 'cleanscan_last_scan_timestamp';
const RETENTION_NOTIFICATION_SENT_KEY = 'cleanscan_retention_notification_sent';

const RETENTION_THRESHOLD_MS = 48 * 60 * 60 * 1000; // 48 hours

export function useRetention() {
  useEffect(() => {
    checkRetentionStatus();
  }, []);

  const checkRetentionStatus = async () => {
    try {
      const lastScanStr = await AsyncStorage.getItem(LAST_SCAN_KEY);
      const notificationSent = await AsyncStorage.getItem(RETENTION_NOTIFICATION_SENT_KEY);

      if (!lastScanStr) {
        // No scan history yet
        return;
      }

      const lastScan = parseInt(lastScanStr, 10);
      const now = Date.now();
      const timeSinceLastScan = now - lastScan;

      if (timeSinceLastScan > RETENTION_THRESHOLD_MS && !notificationSent) {
        // User hasn't scanned in 48 hours, send retention notification
        await sendRetentionNotification();
        await AsyncStorage.setItem(RETENTION_NOTIFICATION_SENT_KEY, 'true');
        
        analytics.trackEvent('retention_notification_sent', {
          hours_since_last_scan: Math.round(timeSinceLastScan / (60 * 60 * 1000)),
        });
      }
    } catch (error) {
      console.error('[Retention] Failed to check status:', error);
    }
  };

  const sendRetentionNotification = async () => {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('[Retention] Notification permission not granted');
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🧹 Time to clean something?',
          body: 'Scan any surface and get instant cleaning guidance from CleanScan AI',
          data: { type: 'retention', screen: 'scan' },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('[Retention] Failed to send notification:', error);
    }
  };

  const recordScan = async () => {
    try {
      await AsyncStorage.setItem(LAST_SCAN_KEY, Date.now().toString());
      await AsyncStorage.removeItem(RETENTION_NOTIFICATION_SENT_KEY);
    } catch (error) {
      console.error('[Retention] Failed to record scan:', error);
    }
  };

  const getLastScanTime = async (): Promise<number | null> => {
    try {
      const lastScanStr = await AsyncStorage.getItem(LAST_SCAN_KEY);
      return lastScanStr ? parseInt(lastScanStr, 10) : null;
    } catch (error) {
      console.error('[Retention] Failed to get last scan time:', error);
      return null;
    }
  };

  return {
    recordScan,
    getLastScanTime,
  };
}
