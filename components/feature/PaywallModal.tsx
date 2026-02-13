import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { colors, spacing, typography, borderRadius, touchTargets, shadows } from '@/constants/theme';
import { useSubscription } from '@/hooks/useSubscription';
import { analytics } from '@/services/analytics';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  feature?: string;
  reason?: string;
}

export function PaywallModal({ visible, onClose, feature, reason }: PaywallModalProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const { purchaseSubscription } = useSubscription();

  const monthlyPrice = 9.99;
  const yearlyPrice = 59.99;
  const yearlyMonthly = 4.99;
  const savings = Math.round((1 - yearlyMonthly / monthlyPrice) * 100);

  const benefits = [
    'Unlimited scans',
    'Guided Cleaning Mode with timers',
    'Commercial & Restaurant protocols',
    'Cloud sync across devices',
    'Priority support',
    'Early access to new features',
  ];

  const handleSubscribe = async () => {
    setIsProcessing(true);
    analytics.trackEvent('subscription_started', {
      billing_period: billingPeriod,
      feature,
    });

    try {
      const productId = billingPeriod === 'yearly' 
        ? 'cleanscan_pro_yearly' 
        : 'cleanscan_pro_monthly';
      
      const result = await purchaseSubscription(productId);
      
      if (result.success) {
        onClose();
      }
    } catch (error) {
      console.error('[Paywall] Purchase error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <LinearGradient colors={['#6366F1', '#8B5CF6']} style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={28} color="#FFFFFF" />
          </Pressable>

          <View style={styles.headerContent}>
            <MaterialIcons name="workspace-premium" size={64} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Premium Membership</Text>
            {reason && <Text style={styles.headerReason}>{reason}</Text>}
          </View>
        </LinearGradient>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Billing Period Toggle */}
          <View style={styles.billingToggle}>
            <Pressable
              onPress={() => setBillingPeriod('monthly')}
              style={[
                styles.billingOption,
                billingPeriod === 'monthly' && styles.billingOptionActive,
              ]}
            >
              <Text
                style={[
                  styles.billingOptionText,
                  billingPeriod === 'monthly' && styles.billingOptionTextActive,
                ]}
              >
                Monthly
              </Text>
              <Text
                style={[
                  styles.billingPrice,
                  billingPeriod === 'monthly' && styles.billingPriceActive,
                ]}
              >
                ${monthlyPrice}/mo
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setBillingPeriod('yearly')}
              style={[
                styles.billingOption,
                billingPeriod === 'yearly' && styles.billingOptionActive,
              ]}
            >
              <View style={styles.savingsBadge}>
                <Text style={styles.savingsText}>Save {savings}%</Text>
              </View>
              <Text
                style={[
                  styles.billingOptionText,
                  billingPeriod === 'yearly' && styles.billingOptionTextActive,
                ]}
              >
                Yearly
              </Text>
              <Text
                style={[
                  styles.billingPrice,
                  billingPeriod === 'yearly' && styles.billingPriceActive,
                ]}
              >
                ${yearlyMonthly}/mo
              </Text>
              <Text style={styles.billingSubtext}>
                Billed ${yearlyPrice}/year
              </Text>
            </Pressable>
          </View>

          {/* Benefits */}
          <View style={styles.benefits}>
            <Text style={styles.benefitsTitle}>Everything in Premium:</Text>
            {benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitItem}>
                <View style={styles.benefitCheck}>
                  <MaterialIcons name="check-circle" size={24} color={colors.success} />
                </View>
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>

          {/* Features Summary */}
          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>What's Included:</Text>
            <Text style={styles.summaryText}>
              Unlimited scans, cloud sync, community features, maintenance reminders, and chemical safety tools.
            </Text>
          </View>

          {/* Trial information */}
          <View style={styles.guarantee}>
            <MaterialIcons name="info-outline" size={28} color={colors.primary} />
            <View style={styles.guaranteeText}>
              <Text style={styles.guaranteeTitle}>7-Day Free Trial</Text>
              <Text style={styles.guaranteeSubtext}>
                Try Premium at no cost. Cancel before trial ends to avoid charges.
              </Text>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Subscribe Button */}
        <View style={styles.footer}>
          <Pressable 
            onPress={handleSubscribe} 
            disabled={isProcessing}
            style={styles.subscribeButton}
          >
            <View style={[styles.subscribeButtonSolid, isProcessing && styles.subscribeButtonDisabled]}>
              <Text style={styles.subscribeButtonText}>
                {isProcessing ? 'Processing...' : 'Start Free Trial'}
              </Text>
              <Text style={styles.subscribeButtonSubtext}>
                Then ${billingPeriod === 'yearly' ? yearlyMonthly : monthlyPrice}/month
              </Text>
            </View>
          </Pressable>

          <Text style={styles.termsText}>
            By subscribing, you agree to our Terms of Service and Privacy Policy.
            Subscription auto-renews unless cancelled 24 hours before period ends.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
  },
  closeButton: {
    alignSelf: 'flex-end',
    width: touchTargets.comfortable,
    height: touchTargets.comfortable,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  headerContent: {
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.extraBold,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  headerReason: {
    fontSize: typography.sizes.lg,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: typography.sizes.lg * 1.5,
  },
  content: {
    flex: 1,
  },
  billingToggle: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  billingOption: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.border,
    position: 'relative',
  },
  billingOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  savingsBadge: {
    position: 'absolute',
    top: -12,
    backgroundColor: colors.success,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  savingsText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  billingOptionText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  billingOptionTextActive: {
    color: colors.primary,
  },
  billingPrice: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  billingPriceActive: {
    color: colors.primary,
  },
  billingSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  benefits: {
    padding: spacing.lg,
  },
  benefitsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  benefitCheck: {
    width: 32,
    alignItems: 'center',
  },
  benefitText: {
    flex: 1,
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    lineHeight: typography.sizes.lg * 1.4,
  },
  summaryBox: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  summaryText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  guarantee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.success + '15',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  guaranteeText: {
    flex: 1,
  },
  guaranteeTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  guaranteeSubtext: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  footer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  subscribeButton: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.medium,
  },
  subscribeButtonSolid: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  subscribeButtonText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    marginBottom: spacing.xs,
  },
  subscribeButtonSubtext: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  termsText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: typography.sizes.xs * 1.5,
  },
  bottomSpacer: {
    height: 40,
  },
  subscribeButtonDisabled: {
    opacity: 0.6,
  },
});
