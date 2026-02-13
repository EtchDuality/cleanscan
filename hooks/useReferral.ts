/**
 * Referral Hook
 * Manages referral system state and actions
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/template';
import {
  getReferralData,
  sendInvite,
  getBonusScans,
  consumeBonusScan,
  ReferralData,
} from '@/services/referral';

export function useReferral() {
  const { user } = useAuth();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [bonusScans, setBonusScans] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadReferralData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [data, scans] = await Promise.all([
        getReferralData(user.id),
        getBonusScans(user.id),
      ]);
      
      setReferralData(data);
      setBonusScans(scans);
    } catch (error) {
      console.error('Failed to load referral data:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadReferralData();
  }, [loadReferralData]);

  const shareReferral = useCallback(async (method: 'sms' | 'email' | 'social') => {
    if (!user) return { success: false, error: 'Not authenticated' };
    
    const result = await sendInvite(user.id, method);
    if (result.success) {
      await loadReferralData();
    }
    return result;
  }, [user, loadReferralData]);

  const useBonusScan = useCallback(async () => {
    if (!user) return false;
    
    const success = await consumeBonusScan(user.id);
    if (success) {
      setBonusScans(prev => prev - 1);
    }
    return success;
  }, [user]);

  return {
    referralData,
    bonusScans,
    loading,
    shareReferral,
    useBonusScan,
    refresh: loadReferralData,
  };
}
