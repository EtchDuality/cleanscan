import { useState, useEffect } from 'react';
import { revenueCat, SubscriptionInfo } from '@/services/revenuecat';

export function useSubscription() {
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      const info = await revenueCat.getSubscriptionInfo();
      setSubscription(info);
      setIsPro(info.isPro && info.isActive);
    } catch (error) {
      console.error('[Subscription] Failed to load:', error);
      setIsPro(false);
    } finally {
      setIsLoading(false);
    }
  };

  const purchaseSubscription = async (productId: string) => {
    try {
      const info = await revenueCat.purchaseSubscription(productId);
      setSubscription(info);
      setIsPro(info.isPro && info.isActive);
      return { success: true, info };
    } catch (error) {
      console.error('[Subscription] Purchase failed:', error);
      return { success: false, error };
    }
  };

  const restorePurchases = async () => {
    try {
      const info = await revenueCat.restorePurchases();
      setSubscription(info);
      setIsPro(info.isPro && info.isActive);
      return { success: true, info };
    } catch (error) {
      console.error('[Subscription] Restore failed:', error);
      return { success: false, error };
    }
  };

  const refresh = async () => {
    await loadSubscription();
  };

  return {
    subscription,
    isPro,
    isLoading,
    purchaseSubscription,
    restorePurchases,
    refresh,
  };
}
