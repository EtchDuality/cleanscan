import { View, Text, StyleSheet, ScrollView, Pressable, Linking, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/template';
import { useSubscription } from '@/hooks/useSubscription';
import { colors, spacing, typography, borderRadius, touchTargets } from '@/constants/theme';
import { revenueCat } from '@/services/revenuecat';

export function UserProfile() {
  const { user, logout } = useAuth();
  const { subscription, isPro, restorePurchases } = useSubscription();
  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) {
      Alert.alert('Logout Failed', error);
    }
  };

  const handleRestorePurchases = async () => {
    const result = await restorePurchases();
    if (result.success) {
      Alert.alert('Success', 'Purchases restored successfully');
    } else {
      Alert.alert('Restore Failed', 'No purchases found to restore');
    }
  };

  const handleManageSubscription = () => {
    revenueCat.openManageSubscription();
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@cleanscan.app?subject=Support Request');
  };

  const handlePrivacyPolicy = () => {
    router.push('/legal/privacy');
  };

  const handleTerms = () => {
    router.push('/legal/terms');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* User Info */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <MaterialIcons name="person" size={48} color={colors.primary} />
        </View>
        <Text style={styles.email}>{user?.email || 'Not logged in'}</Text>
        {isPro && (
          <View style={styles.proBadge}>
            <MaterialIcons name="workspace-premium" size={16} color={colors.warning} />
            <Text style={styles.proText}>Pro Member</Text>
          </View>
        )}
      </View>

      {/* Subscription Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        
        <SettingsItem
          icon="workspace-premium"
          title={isPro ? 'Manage Subscription' : 'Upgrade to Pro'}
          subtitle={isPro ? 'View and manage your subscription' : 'Unlock all features'}
          onPress={handleManageSubscription}
          iconColor={colors.warning}
        />
        
        <SettingsItem
          icon="restore"
          title="Restore Purchases"
          subtitle="Restore previous purchases"
          onPress={handleRestorePurchases}
        />
      </View>

      {/* Legal & Support Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal & Support</Text>
        
        <SettingsItem
          icon="privacy-tip"
          title="Privacy Policy"
          onPress={handlePrivacyPolicy}
          showChevron
        />
        
        <SettingsItem
          icon="description"
          title="Terms of Service"
          onPress={handleTerms}
          showChevron
        />
        
        <SettingsItem
          icon="support"
          title="Contact Support"
          subtitle="Get help with your account"
          onPress={handleContactSupport}
          showChevron
        />
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Build</Text>
          <Text style={styles.infoValue}>2024.1</Text>
        </View>
      </View>

      {/* Logout Button */}
      <Pressable
        onPress={handleLogout}
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <MaterialIcons name="logout" size={24} color={colors.danger} />
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

interface SettingsItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showChevron?: boolean;
  iconColor?: string;
}

function SettingsItem({ icon, title, subtitle, onPress, showChevron, iconColor }: SettingsItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsItem,
        pressed && styles.settingsItemPressed,
      ]}
    >
      <View style={[styles.iconContainer, iconColor && { backgroundColor: iconColor + '20' }]}>
        <MaterialIcons name={icon as any} size={24} color={iconColor || colors.primary} />
      </View>
      <View style={styles.settingsContent}>
        <Text style={styles.settingsTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
      </View>
      {showChevron && (
        <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  email: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.warning + '20',
    borderRadius: borderRadius.full,
  },
  proText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.warning,
  },
  section: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: touchTargets.comfortable,
  },
  settingsItemPressed: {
    backgroundColor: colors.surfaceLight,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsContent: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text,
  },
  settingsSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  infoLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    margin: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.danger + '15',
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.danger + '40',
  },
  logoutText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.danger,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  bottomSpacer: {
    height: 60,
  },
});
