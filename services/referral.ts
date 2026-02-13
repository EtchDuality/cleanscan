/**
 * Referral & Viral Growth Service
 * 
 * Implements viral growth loop with:
 * - Referral code generation
 * - Invite tracking
 * - Reward distribution (bonus scans)
 * - K-factor calculation
 */

import { getSupabaseClient } from '@/template';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabase = getSupabaseClient();

export interface ReferralData {
  referralCode: string;
  referredBy?: string;
  invitesSent: number;
  invitesAccepted: number;
  bonusScansEarned: number;
  kFactor: number;
}

const STORAGE_KEY_REFERRAL = '@referral_data';
const BONUS_SCANS_PER_REFERRAL = 5;

// ============================================================================
// Generate Referral Code
// ============================================================================

export async function generateReferralCode(userId: string): Promise<string> {
  // Create unique 6-character code
  const code = userId.slice(0, 6).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  
  try {
    // Store in database
    await supabase.from('user_referrals').upsert({
      user_id: userId,
      referral_code: code,
      invites_sent: 0,
      invites_accepted: 0,
      bonus_scans_earned: 0,
      created_at: new Date().toISOString(),
    });

    return code;
  } catch (error) {
    console.error('Failed to generate referral code:', error);
    throw error;
  }
}

// ============================================================================
// Get Referral Data
// ============================================================================

export async function getReferralData(userId: string): Promise<ReferralData | null> {
  try {
    const { data, error } = await supabase
      .from('user_referrals')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      referralCode: data.referral_code,
      referredBy: data.referred_by,
      invitesSent: data.invites_sent || 0,
      invitesAccepted: data.invites_accepted || 0,
      bonusScansEarned: data.bonus_scans_earned || 0,
      kFactor: data.invites_sent > 0 ? data.invites_accepted / data.invites_sent : 0,
    };
  } catch (error) {
    console.error('Failed to get referral data:', error);
    return null;
  }
}

// ============================================================================
// Send Invite
// ============================================================================

export async function sendInvite(userId: string, method: 'sms' | 'email' | 'social'): Promise<{ success: boolean; error?: string }> {
  try {
    const referralData = await getReferralData(userId);
    if (!referralData) {
      const code = await generateReferralCode(userId);
      return {
        success: true,
      };
    }

    // Increment invites sent
    await supabase
      .from('user_referrals')
      .update({ invites_sent: referralData.invitesSent + 1 })
      .eq('user_id', userId);

    // Track event for analytics
    await supabase.from('analytics_events').insert({
      user_id: userId,
      event_name: 'referral_invite_sent',
      event_data: { method },
      created_at: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to send invite:', error);
    return { success: false, error: String(error) };
  }
}

// ============================================================================
// Apply Referral Code (New User)
// ============================================================================

export async function applyReferralCode(newUserId: string, referralCode: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Find referrer
    const { data: referrer, error: findError } = await supabase
      .from('user_referrals')
      .select('user_id, invites_accepted, bonus_scans_earned')
      .eq('referral_code', referralCode)
      .single();

    if (findError || !referrer) {
      return { success: false, error: 'Invalid referral code' };
    }

    // Update referrer's stats
    await supabase
      .from('user_referrals')
      .update({
        invites_accepted: referrer.invites_accepted + 1,
        bonus_scans_earned: referrer.bonus_scans_earned + BONUS_SCANS_PER_REFERRAL,
      })
      .eq('user_id', referrer.user_id);

    // Create referral record for new user
    await supabase.from('user_referrals').insert({
      user_id: newUserId,
      referral_code: await generateReferralCode(newUserId),
      referred_by: referrer.user_id,
      bonus_scans_earned: BONUS_SCANS_PER_REFERRAL, // New user also gets bonus
      created_at: new Date().toISOString(),
    });

    // Track conversion
    await supabase.from('analytics_events').insert([
      {
        user_id: referrer.user_id,
        event_name: 'referral_conversion',
        event_data: { referred_user_id: newUserId },
        created_at: new Date().toISOString(),
      },
      {
        user_id: newUserId,
        event_name: 'referral_signup',
        event_data: { referrer_id: referrer.user_id },
        created_at: new Date().toISOString(),
      },
    ]);

    return { success: true };
  } catch (error) {
    console.error('Failed to apply referral code:', error);
    return { success: false, error: String(error) };
  }
}

// ============================================================================
// Get Bonus Scans
// ============================================================================

export async function getBonusScans(userId: string): Promise<number> {
  try {
    const referralData = await getReferralData(userId);
    return referralData?.bonusScansEarned || 0;
  } catch (error) {
    console.error('Failed to get bonus scans:', error);
    return 0;
  }
}

// ============================================================================
// Consume Bonus Scan
// ============================================================================

export async function consumeBonusScan(userId: string): Promise<boolean> {
  try {
    const referralData = await getReferralData(userId);
    if (!referralData || referralData.bonusScansEarned <= 0) {
      return false;
    }

    await supabase
      .from('user_referrals')
      .update({ bonus_scans_earned: referralData.bonusScansEarned - 1 })
      .eq('user_id', userId);

    return true;
  } catch (error) {
    console.error('Failed to consume bonus scan:', error);
    return false;
  }
}

// ============================================================================
// Get Referral Leaderboard
// ============================================================================

export async function getReferralLeaderboard(limit: number = 10): Promise<Array<{
  userId: string;
  username: string;
  invitesAccepted: number;
}>> {
  try {
    const { data, error } = await supabase
      .from('user_referrals')
      .select(`
        user_id,
        invites_accepted,
        user_profiles (username)
      `)
      .order('invites_accepted', { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return data.map(item => ({
      userId: item.user_id,
      username: (item.user_profiles as any)?.username || 'Anonymous',
      invitesAccepted: item.invites_accepted || 0,
    }));
  } catch (error) {
    console.error('Failed to get leaderboard:', error);
    return [];
  }
}

// ============================================================================
// Calculate Global K-Factor
// ============================================================================

export async function calculateGlobalKFactor(): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('user_referrals')
      .select('invites_sent, invites_accepted');

    if (error || !data) {
      return 0;
    }

    const totalSent = data.reduce((sum, item) => sum + (item.invites_sent || 0), 0);
    const totalAccepted = data.reduce((sum, item) => sum + (item.invites_accepted || 0), 0);

    return totalSent > 0 ? totalAccepted / totalSent : 0;
  } catch (error) {
    console.error('Failed to calculate K-factor:', error);
    return 0;
  }
}
