import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CleaningRecommendation } from '@/services/cleaningAnalysis';

const OFFLINE_CACHE_KEY = 'cleanscan_last_protocol';

export function useOfflineMode() {
  const [isOffline, setIsOffline] = useState(false);
  const [cachedProtocol, setCachedProtocol] = useState<CleaningRecommendation | null>(null);

  useEffect(() => {
    // Load cached protocol on mount
    loadCachedProtocol();

    // Listen to network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOffline(!state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const loadCachedProtocol = async () => {
    try {
      const cached = await AsyncStorage.getItem(OFFLINE_CACHE_KEY);
      if (cached) {
        setCachedProtocol(JSON.parse(cached));
      }
    } catch (error) {
      console.error('[OfflineMode] Failed to load cached protocol:', error);
    }
  };

  const cacheProtocol = async (protocol: CleaningRecommendation) => {
    try {
      await AsyncStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(protocol));
      setCachedProtocol(protocol);
    } catch (error) {
      console.error('[OfflineMode] Failed to cache protocol:', error);
    }
  };

  const clearCache = async () => {
    try {
      await AsyncStorage.removeItem(OFFLINE_CACHE_KEY);
      setCachedProtocol(null);
    } catch (error) {
      console.error('[OfflineMode] Failed to clear cache:', error);
    }
  };

  return {
    isOffline,
    cachedProtocol,
    cacheProtocol,
    clearCache,
  };
}
