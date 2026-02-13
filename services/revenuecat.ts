/**
 * RevenueCat Integration Service
 * Handles subscription management and purchase flows
 */

export type SubscriptionTier = 'free' | 'pro_monthly' | 'pro_yearly';

export interface SubscriptionInfo {
  tier: SubscriptionTier;
  isActive: boolean;
  expiresAt?: Date;
  willRenew: boolean;
  isPro: boolean;
}

export interface SubscriptionOffering {
  identifier: string;
  productId: string;
  price: number;
  priceString: string;
  duration: 'monthly' | 'yearly';
  trialDays: number;
}

class RevenueCatService {
  private isInitialized = false;
  private currentSubscription: SubscriptionInfo = {
    tier: 'free',
    isActive: false,
    willRenew: false,
    isPro: false,
  };

  /**
   * Initialize RevenueCat SDK
   * In production, call this with your API key
   */
  async initialize(apiKey?: string) {
    if (this.isInitialized) return;

    try {
      // In production: Initialize RevenueCat SDK
      // import Purchases from 'react-native-purchases';
      // await Purchases.configure({ apiKey });
      
      console.log('[RevenueCat] Initialized (mock mode)');
      this.isInitialized = true;
    } catch (error) {
      console.error('[RevenueCat] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get available subscription offerings
   */
  async getOfferings(): Promise<SubscriptionOffering[]> {
    // In production: Fetch from RevenueCat
    // const offerings = await Purchases.getOfferings();
    
    // Mock offerings
    return [
      {
        identifier: 'pro_monthly',
        productId: 'cleanscan_pro_monthly',
        price: 9.99,
        priceString: '$9.99',
        duration: 'monthly',
        trialDays: 7,
      },
      {
        identifier: 'pro_yearly',
        productId: 'cleanscan_pro_yearly',
        price: 59.99,
        priceString: '$59.99',
        duration: 'yearly',
        trialDays: 7,
      },
    ];
  }

  /**
   * Purchase a subscription
   */
  async purchaseSubscription(productId: string): Promise<SubscriptionInfo> {
    try {
      console.log('[RevenueCat] Starting purchase:', productId);
      
      // In production: Process purchase via RevenueCat
      // const purchaserInfo = await Purchases.purchasePackage(package);
      
      // Mock successful purchase
      const isPro = productId.includes('pro');
      const isYearly = productId.includes('yearly');
      
      this.currentSubscription = {
        tier: isYearly ? 'pro_yearly' : 'pro_monthly',
        isActive: true,
        expiresAt: new Date(Date.now() + (isYearly ? 365 : 30) * 24 * 60 * 60 * 1000),
        willRenew: true,
        isPro,
      };
      
      return this.currentSubscription;
    } catch (error) {
      console.error('[RevenueCat] Purchase failed:', error);
      throw error;
    }
  }

  /**
   * Restore previous purchases
   */
  async restorePurchases(): Promise<SubscriptionInfo> {
    try {
      console.log('[RevenueCat] Restoring purchases');
      
      // In production: Restore via RevenueCat
      // const purchaserInfo = await Purchases.restorePurchases();
      
      // Mock: Return current subscription state
      return this.currentSubscription;
    } catch (error) {
      console.error('[RevenueCat] Restore failed:', error);
      throw error;
    }
  }

  /**
   * Get current subscription info
   */
  async getSubscriptionInfo(): Promise<SubscriptionInfo> {
    // In production: Fetch from RevenueCat
    // const purchaserInfo = await Purchases.getCustomerInfo();
    
    return this.currentSubscription;
  }

  /**
   * Check if user has Pro access
   */
  async isPro(): Promise<boolean> {
    const info = await this.getSubscriptionInfo();
    return info.isPro && info.isActive;
  }

  /**
   * Cancel subscription
   * Note: Actual cancellation happens through App Store/Play Store
   */
  openManageSubscription() {
    console.log('[RevenueCat] Opening subscription management');
    // In production: Deep link to App Store subscriptions
    // Linking.openURL('https://apps.apple.com/account/subscriptions');
  }

  /**
   * Mock method for testing Pro access
   * Remove in production
   */
  __MOCK__setProAccess(isPro: boolean) {
    this.currentSubscription = {
      ...this.currentSubscription,
      tier: isPro ? 'pro_yearly' : 'free',
      isActive: isPro,
      isPro,
    };
  }
}

// Singleton instance
export const revenueCat = new RevenueCatService();
