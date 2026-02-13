import { useState, useEffect } from 'react';
import {
  monetization,
  SubscriptionTier,
  UserSubscription,
  SubscriptionFeatures,
} from '@/services/monetization';

export function useMonetization() {
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>('free');
  const [features, setFeatures] = useState<SubscriptionFeatures>(monetization.getFeatures());

  useEffect(() => {
    // In production: Load subscription status from backend
    // For now, using local state
    const tier = monetization.getCurrentTier();
    setCurrentTier(tier);
    setFeatures(monetization.getFeatures());
  }, []);

  const canPerformAction = (
    action: 'scan' | 'save_recipe' | 'add_garage_item' | 'create_post',
    currentCount: number
  ) => {
    return monetization.canPerformAction(action, currentCount);
  };

  const hasFeature = (feature: keyof SubscriptionFeatures): boolean => {
    return monetization.hasFeature(feature);
  };

  const updateSubscription = (subscription: UserSubscription) => {
    monetization.setSubscription(subscription);
    setCurrentTier(subscription.tier);
    setFeatures(monetization.getFeatures());
  };

  const getUpgradeBenefits = (targetTier: SubscriptionTier) => {
    return monetization.getUpgradeBenefits(targetTier);
  };

  const getTrialInfo = () => {
    return monetization.getTrialInfo();
  };

  return {
    currentTier,
    features,
    canPerformAction,
    hasFeature,
    updateSubscription,
    getUpgradeBenefits,
    getTrialInfo,
    isPremium: currentTier !== 'free',
    isOnTrial: monetization.isOnTrial(),
  };
}
