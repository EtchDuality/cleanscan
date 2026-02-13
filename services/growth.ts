import { analytics } from './analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REFERRAL_CODE_KEY = 'cleanscan_referral_code';
const SHARE_COUNT_KEY = 'cleanscan_share_count';
const INSTALL_SOURCE_KEY = 'cleanscan_install_source';

interface ShareMetadata {
  protocol_id?: string;
  feature?: string;
  medium?: 'social' | 'message' | 'email' | 'other';
}

interface ReferralData {
  code: string;
  source: string;
  timestamp: number;
}

class GrowthTracker {
  private shareCount: number = 0;

  async initialize() {
    try {
      const count = await AsyncStorage.getItem(SHARE_COUNT_KEY);
      this.shareCount = count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.error('[Growth] Failed to initialize:', error);
    }
  }

  // Share tracking
  async trackShare(metadata: ShareMetadata) {
    this.shareCount++;
    
    try {
      await AsyncStorage.setItem(SHARE_COUNT_KEY, this.shareCount.toString());
    } catch (error) {
      console.error('[Growth] Failed to save share count:', error);
    }

    analytics.trackEvent('share_initiated', {
      ...metadata,
      total_shares: this.shareCount,
    });
  }

  async trackShareCompleted(metadata: ShareMetadata) {
    analytics.trackEvent('share_completed', metadata);
  }

  // Referral tracking
  async setReferralCode(code: string, source: string = 'unknown') {
    try {
      const referralData: ReferralData = {
        code,
        source,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(REFERRAL_CODE_KEY, JSON.stringify(referralData));
      
      analytics.trackEvent('referral_attributed', {
        code,
        source,
      });
    } catch (error) {
      console.error('[Growth] Failed to save referral code:', error);
    }
  }

  async getReferralCode(): Promise<ReferralData | null> {
    try {
      const data = await AsyncStorage.getItem(REFERRAL_CODE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('[Growth] Failed to get referral code:', error);
      return null;
    }
  }

  // Install source tracking
  async setInstallSource(source: string) {
    try {
      await AsyncStorage.setItem(INSTALL_SOURCE_KEY, source);
      
      analytics.trackEvent('install_attributed', {
        source,
      });
    } catch (error) {
      console.error('[Growth] Failed to save install source:', error);
    }
  }

  async getInstallSource(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(INSTALL_SOURCE_KEY);
    } catch (error) {
      console.error('[Growth] Failed to get install source:', error);
      return null;
    }
  }

  // Viral coefficient tracking
  getShareCount(): number {
    return this.shareCount;
  }

  // Track feature discovery
  trackFeatureDiscovered(feature: string) {
    analytics.trackEvent('feature_discovered', { feature });
  }

  trackFeatureUsed(feature: string) {
    analytics.trackEvent('feature_used', { feature });
  }
}

export const growth = new GrowthTracker();
