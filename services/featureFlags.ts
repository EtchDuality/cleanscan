import AsyncStorage from '@react-native-async-storage/async-storage';
import { analytics } from './analytics';

const FEATURE_FLAGS_KEY = 'cleanscan_feature_flags';

interface FeatureFlags {
  // Monetization
  pro_gating_enabled: boolean;
  trial_duration_days: number;
  monthly_price: number;
  yearly_price: number;
  
  // Onboarding
  show_onboarding: boolean;
  onboarding_version: number;
  safety_disclaimer_required: boolean;
  
  // Protocol
  enable_protocol_versioning: boolean;
  enable_confidence_gates: boolean;
  confidence_threshold: number;
  enable_safety_validation: boolean;
  
  // Features
  enable_guided_mode: boolean;
  enable_community_features: boolean;
  enable_analytics_dashboard: boolean;
  enable_test_mode: boolean;
  
  // Experimental
  experimental_ai_model: string | null;
  experimental_protocols: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  // Monetization
  pro_gating_enabled: true,
  trial_duration_days: 7,
  monthly_price: 9.99,
  yearly_price: 59.99,
  
  // Onboarding
  show_onboarding: true,
  onboarding_version: 1,
  safety_disclaimer_required: true,
  
  // Protocol
  enable_protocol_versioning: true,
  enable_confidence_gates: true,
  confidence_threshold: 0.70,
  enable_safety_validation: true,
  
  // Features
  enable_guided_mode: true,
  enable_community_features: true,
  enable_analytics_dashboard: false,
  enable_test_mode: __DEV__,
  
  // Experimental
  experimental_ai_model: null,
  experimental_protocols: false,
};

class FeatureFlagManager {
  private flags: FeatureFlags = DEFAULT_FLAGS;
  private initialized: boolean = false;

  async initialize() {
    try {
      const stored = await AsyncStorage.getItem(FEATURE_FLAGS_KEY);
      if (stored) {
        const storedFlags = JSON.parse(stored);
        this.flags = { ...DEFAULT_FLAGS, ...storedFlags };
      }
      this.initialized = true;
      console.log('[FeatureFlags] Initialized:', this.flags);
    } catch (error) {
      console.error('[FeatureFlags] Failed to initialize:', error);
      this.flags = DEFAULT_FLAGS;
      this.initialized = true;
    }
  }

  async updateFlags(updates: Partial<FeatureFlags>) {
    this.flags = { ...this.flags, ...updates };
    
    try {
      await AsyncStorage.setItem(FEATURE_FLAGS_KEY, JSON.stringify(this.flags));
      
      analytics.trackEvent('feature_flags_updated', {
        updated_keys: Object.keys(updates),
      });
    } catch (error) {
      console.error('[FeatureFlags] Failed to save flags:', error);
    }
  }

  getFlag<K extends keyof FeatureFlags>(key: K): FeatureFlags[K] {
    if (!this.initialized) {
      console.warn('[FeatureFlags] Not initialized yet, using default value');
      return DEFAULT_FLAGS[key];
    }
    return this.flags[key];
  }

  getAllFlags(): FeatureFlags {
    return { ...this.flags };
  }

  resetToDefaults() {
    this.flags = DEFAULT_FLAGS;
    AsyncStorage.setItem(FEATURE_FLAGS_KEY, JSON.stringify(DEFAULT_FLAGS)).catch(console.error);
  }

  // Convenience methods
  isProGatingEnabled(): boolean {
    return this.getFlag('pro_gating_enabled');
  }

  isGuidedModeEnabled(): boolean {
    return this.getFlag('enable_guided_mode');
  }

  getConfidenceThreshold(): number {
    return this.getFlag('confidence_threshold');
  }

  isTestModeEnabled(): boolean {
    return this.getFlag('enable_test_mode');
  }
}

export const featureFlags = new FeatureFlagManager();
