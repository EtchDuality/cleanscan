/**
 * Monetization Service
 * Manages subscription tiers, free tier limits, and premium features
 */

export type SubscriptionTier = 'free' | 'premium' | 'pro';

export interface SubscriptionFeatures {
  // Scanning
  maxScansPerMonth: number | 'unlimited';
  advancedAnalysis: boolean;
  
  // Storage
  cloudSync: boolean;
  maxSavedRecipes: number | 'unlimited';
  maxGarageItems: number | 'unlimited';
  
  // Community
  communityAccess: boolean;
  canCreatePosts: boolean;
  maxPostsPerMonth: number | 'unlimited';
  
  // Features
  chemicalChecker: boolean;
  maintenanceReminders: boolean;
  multiMode: boolean;
  maxActiveModes: number;
  
  // Support
  prioritySupport: boolean;
  adFree: boolean;
}

export const SUBSCRIPTION_TIERS: Record<SubscriptionTier, SubscriptionFeatures> = {
  free: {
    maxScansPerMonth: 3,
    advancedAnalysis: false,
    cloudSync: false,
    maxSavedRecipes: 5,
    maxGarageItems: 3,
    communityAccess: true,
    canCreatePosts: false,
    maxPostsPerMonth: 0,
    chemicalChecker: false,
    maintenanceReminders: false,
    multiMode: false,
    maxActiveModes: 1,
    prioritySupport: false,
    adFree: false,
  },
  premium: {
    maxScansPerMonth: 'unlimited',
    advancedAnalysis: true,
    cloudSync: true,
    maxSavedRecipes: 'unlimited',
    maxGarageItems: 'unlimited',
    communityAccess: true,
    canCreatePosts: true,
    maxPostsPerMonth: 'unlimited',
    chemicalChecker: true,
    maintenanceReminders: true,
    multiMode: true,
    maxActiveModes: 3,
    prioritySupport: false,
    adFree: true,
  },
  pro: {
    maxScansPerMonth: 'unlimited',
    advancedAnalysis: true,
    cloudSync: true,
    maxSavedRecipes: 'unlimited',
    maxGarageItems: 'unlimited',
    communityAccess: true,
    canCreatePosts: true,
    maxPostsPerMonth: 'unlimited',
    chemicalChecker: true,
    maintenanceReminders: true,
    multiMode: true,
    maxActiveModes: 10,
    prioritySupport: true,
    adFree: true,
  },
};

export interface SubscriptionPrice {
  tier: SubscriptionTier;
  monthly: number;
  yearly: number;
  yearlyMonthly: number; // Monthly price if paid yearly
  savings: number; // Percentage saved with yearly
}

export const SUBSCRIPTION_PRICES: SubscriptionPrice[] = [
  {
    tier: 'free',
    monthly: 0,
    yearly: 0,
    yearlyMonthly: 0,
    savings: 0,
  },
  {
    tier: 'premium',
    monthly: 6.99,
    yearly: 49.99,
    yearlyMonthly: 4.17,
    savings: 40,
  },
  {
    tier: 'pro',
    monthly: 12.99,
    yearly: 99.99,
    yearlyMonthly: 8.33,
    savings: 36,
  },
];

export interface UserSubscription {
  tier: SubscriptionTier;
  isActive: boolean;
  expiresAt?: Date;
  startedAt?: Date;
  isTrial?: boolean;
  trialEndsAt?: Date;
}

class MonetizationService {
  private currentSubscription: UserSubscription = {
    tier: 'free',
    isActive: true,
  };

  /**
   * Set user's subscription status
   */
  setSubscription(subscription: UserSubscription) {
    this.currentSubscription = subscription;
  }

  /**
   * Get current subscription tier
   */
  getCurrentTier(): SubscriptionTier {
    return this.currentSubscription.tier;
  }

  /**
   * Get features for current tier
   */
  getFeatures(): SubscriptionFeatures {
    return SUBSCRIPTION_TIERS[this.currentSubscription.tier];
  }

  /**
   * Check if user has access to a feature
   */
  hasFeature(feature: keyof SubscriptionFeatures): boolean {
    const features = this.getFeatures();
    return !!features[feature];
  }

  /**
   * Check if user can perform an action (respects limits)
   */
  canPerformAction(action: 'scan' | 'save_recipe' | 'add_garage_item' | 'create_post', currentCount: number): {
    allowed: boolean;
    reason?: string;
    upgradeRequired?: boolean;
  } {
    const features = this.getFeatures();

    switch (action) {
      case 'scan': {
        const limit = features.maxScansPerMonth;
        if (limit === 'unlimited') return { allowed: true };
        if (currentCount >= limit) {
          return {
            allowed: false,
            reason: `You've reached your monthly limit of ${limit} scans. Upgrade to Premium for unlimited scans!`,
            upgradeRequired: true,
          };
        }
        return { allowed: true };
      }

      case 'save_recipe': {
        const limit = features.maxSavedRecipes;
        if (limit === 'unlimited') return { allowed: true };
        if (currentCount >= limit) {
          return {
            allowed: false,
            reason: `You've saved the maximum of ${limit} recipes. Upgrade to save unlimited recipes!`,
            upgradeRequired: true,
          };
        }
        return { allowed: true };
      }

      case 'add_garage_item': {
        const limit = features.maxGarageItems;
        if (limit === 'unlimited') return { allowed: true };
        if (currentCount >= limit) {
          return {
            allowed: false,
            reason: `You've registered ${limit} items. Upgrade to Premium to track unlimited items!`,
            upgradeRequired: true,
          };
        }
        return { allowed: true };
      }

      case 'create_post': {
        if (!features.canCreatePosts) {
          return {
            allowed: false,
            reason: 'Upgrade to Premium to share your transformations with the community!',
            upgradeRequired: true,
          };
        }
        const limit = features.maxPostsPerMonth;
        if (limit === 'unlimited') return { allowed: true };
        if (currentCount >= limit) {
          return {
            allowed: false,
            reason: `You've reached your monthly limit of ${limit} posts.`,
            upgradeRequired: true,
          };
        }
        return { allowed: true };
      }

      default:
        return { allowed: true };
    }
  }

  /**
   * Check if user is on free trial
   */
  isOnTrial(): boolean {
    return !!this.currentSubscription.isTrial;
  }

  /**
   * Get trial expiration info
   */
  getTrialInfo(): { isActive: boolean; daysRemaining?: number } {
    if (!this.currentSubscription.isTrial || !this.currentSubscription.trialEndsAt) {
      return { isActive: false };
    }

    const now = Date.now();
    const trialEnd = this.currentSubscription.trialEndsAt.getTime();
    const daysRemaining = Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24));

    return {
      isActive: daysRemaining > 0,
      daysRemaining: Math.max(0, daysRemaining),
    };
  }

  /**
   * Get upgrade benefits for a specific tier
   */
  getUpgradeBenefits(targetTier: SubscriptionTier): string[] {
    const currentFeatures = this.getFeatures();
    const targetFeatures = SUBSCRIPTION_TIERS[targetTier];

    const benefits: string[] = [];

    if (targetFeatures.maxScansPerMonth === 'unlimited' && currentFeatures.maxScansPerMonth !== 'unlimited') {
      benefits.push('✨ Unlimited AI scans');
    }
    if (targetFeatures.cloudSync && !currentFeatures.cloudSync) {
      benefits.push('☁️ Cloud sync across devices');
    }
    if (targetFeatures.maxGarageItems === 'unlimited' && currentFeatures.maxGarageItems !== 'unlimited') {
      benefits.push('📦 Unlimited product registry');
    }
    if (targetFeatures.canCreatePosts && !currentFeatures.canCreatePosts) {
      benefits.push('📸 Share before/after transformations');
    }
    if (targetFeatures.chemicalChecker && !currentFeatures.chemicalChecker) {
      benefits.push('🧪 Chemical compatibility checker');
    }
    if (targetFeatures.maintenanceReminders && !currentFeatures.maintenanceReminders) {
      benefits.push('⏰ Smart maintenance reminders');
    }
    if (targetFeatures.multiMode && !currentFeatures.multiMode) {
      benefits.push('🏢 Multiple lifestyle modes');
    }
    if (targetFeatures.adFree && !currentFeatures.adFree) {
      benefits.push('🚫 Ad-free experience');
    }
    if (targetFeatures.prioritySupport && !currentFeatures.prioritySupport) {
      benefits.push('⚡ Priority support');
    }

    return benefits;
  }
}

export const monetization = new MonetizationService();
