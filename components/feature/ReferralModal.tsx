import { View, Text, StyleSheet, Pressable, Modal, Share, Clipboard } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { useAuth } from '@/template';
import { getReferralData, sendInvite, ReferralData } from '@/services/referral';

interface ReferralModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ReferralModal({ visible, onClose }: ReferralModalProps) {
  const { user } = useAuth();
  const [referralData, setReferralData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (visible && user) {
      loadReferralData();
    }
  }, [visible, user]);

  const loadReferralData = async () => {
    if (!user) return;
    
    setLoading(true);
    const data = await getReferralData(user.id);
    setReferralData(data);
    setLoading(false);
  };

  const handleShare = async () => {
    if (!referralData || !user) return;

    const message = `Join me on CleanScan! Get expert AI-powered cleaning guidance for anything and everything. Use my code ${referralData.referralCode} to get 5 bonus scans. Download now: https://cleanscan.app/invite/${referralData.referralCode}`;

    try {
      await Share.share({ message });
      await sendInvite(user.id, 'social');
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  const handleCopyCode = () => {
    if (!referralData) return;
    
    Clipboard.setString(referralData.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!referralData) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.giftIcon}>
                <MaterialIcons name="card-giftcard" size={32} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Invite Friends</Text>
                <Text style={styles.headerSubtitle}>Give 5 scans, Get 5 scans</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={28} color={colors.textMuted} />
            </Pressable>
          </View>

          {/* Stats */}
          <View style={styles.stats}>
            <StatCard
              icon="send"
              value={referralData.invitesSent}
              label="Invites Sent"
            />
            <StatCard
              icon="check-circle"
              value={referralData.invitesAccepted}
              label="Friends Joined"
            />
            <StatCard
              icon="star"
              value={referralData.bonusScansEarned}
              label="Bonus Scans"
            />
          </View>

          {/* Referral Code */}
          <View style={styles.codeSection}>
            <Text style={styles.codeLabel}>Your Referral Code</Text>
            <View style={styles.codeContainer}>
              <Text style={styles.code}>{referralData.referralCode}</Text>
              <Pressable
                onPress={handleCopyCode}
                style={({ pressed }) => [
                  styles.copyButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <MaterialIcons 
                  name={copied ? 'check' : 'content-copy'} 
                  size={20} 
                  color={colors.primary} 
                />
                <Text style={styles.copyText}>
                  {copied ? 'Copied!' : 'Copy'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* How it Works */}
          <View style={styles.howItWorks}>
            <Text style={styles.sectionTitle}>How It Works</Text>
            <Step
              number={1}
              text="Share your unique code with friends"
            />
            <Step
              number={2}
              text="They sign up and get 5 bonus scans"
            />
            <Step
              number={3}
              text="You get 5 bonus scans per friend"
            />
          </View>

          {/* Share Button */}
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.shareButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons name="share" size={24} color="#FFFFFF" />
            <Text style={styles.shareButtonText}>Share with Friends</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function StatCard({ icon, value, label }: { icon: string; value: number; label: string }) {
  return (
    <View style={styles.statCard}>
      <MaterialIcons name={icon as any} size={24} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Step({ number, text }: { number: number; text: string }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.background,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingBottom: spacing.xl,
    maxHeight: '90%',
    ...shadows.large,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  giftIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.success,
    fontWeight: typography.weights.semibold,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs / 2,
  },
  codeSection: {
    padding: spacing.lg,
  },
  codeLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    fontWeight: typography.weights.medium,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.primary + '30',
    borderStyle: 'dashed',
  },
  code: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    letterSpacing: 2,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  copyText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  howItWorks: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: typography.sizes.md * 1.5,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  shareButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
