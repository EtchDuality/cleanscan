import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LifestyleMode, UserProfile, LIFESTYLE_MODES } from '@/services/lifestyleModes';

const USER_PROFILE_KEY = '@cleanscan_user_profile';

export function useLifestyleMode() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentMode, setCurrentMode] = useState<LifestyleMode>('home');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
      if (data) {
        const userProfile = JSON.parse(data) as UserProfile;
        setProfile(userProfile);
        setCurrentMode(userProfile.primaryMode);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const createProfile = async (data: Omit<UserProfile, 'id'>) => {
    try {
      const newProfile: UserProfile = {
        ...data,
        id: `user_${Date.now()}`,
      };
      
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(newProfile));
      setProfile(newProfile);
      setCurrentMode(newProfile.primaryMode);
      return true;
    } catch (error) {
      console.error('Failed to create profile:', error);
      return false;
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!profile) return false;

    try {
      const updatedProfile = { ...profile, ...updates };
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
      setProfile(updatedProfile);
      
      if (updates.primaryMode) {
        setCurrentMode(updates.primaryMode);
      }
      
      return true;
    } catch (error) {
      console.error('Failed to update profile:', error);
      return false;
    }
  };

  const switchMode = async (mode: LifestyleMode) => {
    if (!profile) return false;

    try {
      // Add to active modes if not already there
      const activeModes = profile.activeModes.includes(mode)
        ? profile.activeModes
        : [...profile.activeModes, mode];

      const updatedProfile = { ...profile, activeModes };
      await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
      setProfile(updatedProfile);
      setCurrentMode(mode);
      return true;
    } catch (error) {
      console.error('Failed to switch mode:', error);
      return false;
    }
  };

  const getModeConfig = (mode?: LifestyleMode) => {
    return LIFESTYLE_MODES[mode || currentMode];
  };

  const hasProfile = profile !== null;

  return {
    profile,
    currentMode,
    isLoading,
    hasProfile,
    createProfile,
    updateProfile,
    switchMode,
    getModeConfig,
    allModes: LIFESTYLE_MODES,
  };
}
