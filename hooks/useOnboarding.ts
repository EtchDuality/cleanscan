import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = 'onboarding_completed';
const SAFETY_DISCLAIMER_KEY = 'safety_disclaimer_accepted';

export function useOnboarding() {
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);
  const [safetyDisclaimerAccepted, setSafetyDisclaimerAccepted] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOnboardingState();
  }, []);

  const loadOnboardingState = async () => {
    try {
      const [onboarding, disclaimer] = await Promise.all([
        AsyncStorage.getItem(ONBOARDING_KEY),
        AsyncStorage.getItem(SAFETY_DISCLAIMER_KEY),
      ]);
      setOnboardingComplete(onboarding === 'true');
      setSafetyDisclaimerAccepted(disclaimer === 'true');
    } catch (error) {
      console.error('[Onboarding] Failed to load state:', error);
      setOnboardingComplete(false);
      setSafetyDisclaimerAccepted(false);
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      setOnboardingComplete(true);
    } catch (error) {
      console.error('[Onboarding] Failed to save completion:', error);
    }
  };

  const acceptSafetyDisclaimer = async () => {
    try {
      await AsyncStorage.setItem(SAFETY_DISCLAIMER_KEY, 'true');
      setSafetyDisclaimerAccepted(true);
    } catch (error) {
      console.error('[Onboarding] Failed to save disclaimer:', error);
    }
  };

  const resetOnboarding = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(ONBOARDING_KEY),
        AsyncStorage.removeItem(SAFETY_DISCLAIMER_KEY),
      ]);
      setOnboardingComplete(false);
      setSafetyDisclaimerAccepted(false);
    } catch (error) {
      console.error('[Onboarding] Failed to reset:', error);
    }
  };

  return {
    onboardingComplete,
    safetyDisclaimerAccepted,
    isLoading,
    completeOnboarding,
    acceptSafetyDisclaimer,
    resetOnboarding,
  };
}
