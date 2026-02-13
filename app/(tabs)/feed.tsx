import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { useLifestyleMode } from '@/hooks/useLifestyleMode';
import { useProductRegistry } from '@/hooks/useProductRegistry';
import { useScanHistory } from '@/hooks/useScanHistory';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useRouter } from 'expo-router';

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, currentMode, getModeConfig, allModes } = useLifestyleMode();
  const { stats: productStats, getOverdue, getUpcoming } = useProductRegistry();
  const { stats: scanStats, allHistory } = useScanHistory();
  
  const [refreshing, setRefreshing] = useState(false);
  const [overdueItems, setOverdueItems] = useState<any[]>([]);
  const [upcomingItems, setUpcomingItems] = useState<any[]>([]);

  const modeConfig = getModeConfig();

  const loadData = useCallback(async () => {
    const overdue = await getOverdue();
    const upcoming = await getUpcoming();
    setOverdueItems(overdue);
    setUpcomingItems(upcoming);
  }, [getOverdue, getUpcoming]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  useState(() => {
    loadData();
  });

  // Get recent scans (last 7 days) for Stories
  const recentScans = allHistory
    .filter(item => {
      const daysSince = (Date.now() - item.scannedAt) / (1000 * 60 * 60 * 24);
      return daysSince <= 7;
    })
    .slice(0, 10);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View>
          <Text style={styles.greeting}>Hello, {profile?.displayName || 'there'}!</Text>
          <View style={styles.modeIndicator}>
            <View style={[styles.modeDot, { backgroundColor: modeConfig.primaryColor }]} />
            <Text style={styles.modeText}>{modeConfig.name}</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          style={styles.profileButton}
        >
          <MaterialIcons name="person" size={28} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.feed}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Stories-style Recent Activity */}
        {recentScans.length > 0 && (
          <View style={styles.storiesSection}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.stories}
            >
              {recentScans.map((scan) => (
                <Pressable
                  key={scan.id}
                  onPress={() => router.push('/(tabs)/history')}
                  style={styles.storyItem}
                >
                  <LinearGradient
                    colors={[modeConfig.primaryColor, modeConfig.primaryColor + '80']}
                    style={styles.storyRing}
                  >
                    <Image
                      source={{ uri: scan.imageUri }}
                      style={styles.storyImage}
                      contentFit="cover"
                    />
                  </LinearGradient>
                  <Text style={styles.storyLabel} numberOfLines={1}>
                    {scan.recommendation.itemIdentified.split(' ').slice(0, 2).join(' ')}
                  </Text>
                </Pressable>
              ))}

              {/* Add New Story */}
              <Pressable style={styles.storyItem}>
                <View style={[styles.storyRing, styles.addStoryRing]}>
                  <View style={styles.addStoryButton}>
                    <MaterialIcons name="add" size={32} color={colors.primary} />
                  </View>
                </View>
                <Text style={styles.storyLabel}>Scan</Text>
              </Pressable>
            </ScrollView>
          </View>
        )}

        {/* Quick Stats Cards */}
        <View style={styles.statsSection}>
          <View style={styles.statsRow}>
            <StatCard
              icon="cleaning-services"
              value={scanStats.totalCleaned}
              label="Items Cleaned"
              color={modeConfig.primaryColor}
              onPress={() => router.push('/(tabs)/history')}
            />
            <StatCard
              icon="inventory"
              value={productStats?.totalProducts || 0}
              label="Registered"
              color={colors.info}
              onPress={() => router.push('/(tabs)/garage')}
            />
          </View>

          <View style={styles.statsRow}>
            <StatCard
              icon="savings"
              value={`$${productStats?.totalSaved || 0}`}
              label="Money Saved"
              color={colors.success}
              large
            />
          </View>
        </View>

        {/* Urgent Actions */}
        {overdueItems.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Needs Attention ({overdueItems.length})
              </Text>
              <MaterialIcons name="notification-important" size={24} color={colors.danger} />
            </View>

            {overdueItems.slice(0, 3).map((item) => (
              <ActionCard
                key={item.id}
                item={item}
                type="overdue"
                onPress={() => router.push('/(tabs)/garage')}
              />
            ))}
          </View>
        )}

        {/* Upcoming Maintenance */}
        {upcomingItems.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Coming Up ({upcomingItems.length})
              </Text>
              <MaterialIcons name="schedule" size={24} color={colors.warning} />
            </View>

            {upcomingItems.slice(0, 3).map((item) => (
              <ActionCard
                key={item.id}
                item={item}
                type="upcoming"
                onPress={() => router.push('/(tabs)/garage')}
              />
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <QuickActionButton
              icon="qr-code-scanner"
              label="Scan Item"
              color={modeConfig.primaryColor}
              onPress={() => router.push('/(tabs)')}
            />
            <QuickActionButton
              icon="add-circle"
              label="Add to Garage"
              color={colors.info}
              onPress={() => router.push('/(tabs)/garage')}
            />
            <QuickActionButton
              icon="science"
              label="Chemical Check"
              color={colors.warning}
              onPress={() => router.push('/(tabs)/profile')}
            />
          </View>
        </View>

        {/* Mode-Specific Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{modeConfig.name} Tips</Text>
          <View style={styles.tipCard}>
            <MaterialIcons name="lightbulb" size={32} color={modeConfig.primaryColor} />
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Pro Tip</Text>
              <Text style={styles.tipText}>
                {modeConfig.complianceStandards[0]} compliance is crucial for your operations. Keep records of all maintenance activities.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, value, label, color, large, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.statCard,
        large && styles.statCardLarge,
        pressed && styles.statCardPressed,
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <MaterialIcons name={icon} size={28} color={color} />
      </View>
      <View style={styles.statInfo}>
        <Text style={[styles.statValue, { color }]}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </Pressable>
  );
}

function ActionCard({ item, type, onPress }: any) {
  const isOverdue = type === 'overdue';
  const badgeColor = isOverdue ? colors.danger : colors.warning;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionCard,
        pressed && styles.actionCardPressed,
      ]}
    >
      <Image source={{ uri: item.imageUri }} style={styles.actionImage} contentFit="cover" />
      
      <View style={styles.actionInfo}>
        <Text style={styles.actionName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.actionCategory}>{item.category}</Text>
        
        <View style={[styles.actionBadge, { backgroundColor: badgeColor + '20' }]}>
          <MaterialIcons
            name={isOverdue ? 'warning' : 'schedule'}
            size={14}
            color={badgeColor}
          />
          <Text style={[styles.actionBadgeText, { color: badgeColor }]}>
            {isOverdue ? 'Overdue' : 'Due soon'}
          </Text>
        </View>
      </View>

      <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
    </Pressable>
  );
}

function QuickActionButton({ icon, label, color, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.quickActionButton,
        { backgroundColor: color + '15' },
        pressed && styles.quickActionPressed,
      ]}
    >
      <MaterialIcons name={icon} size={32} color={color} />
      <Text style={[styles.quickActionLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  greeting: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs / 2,
  },
  modeDot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
  },
  modeText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feed: {
    flex: 1,
  },
  storiesSection: {
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  stories: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  storyItem: {
    alignItems: 'center',
    width: 72,
  },
  storyRing: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    padding: 3,
    marginBottom: spacing.xs,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
  },
  addStoryRing: {
    backgroundColor: colors.border,
  },
  addStoryButton: {
    width: '100%',
    height: '100%',
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  statsSection: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardLarge: {
    flex: 1,
  },
  statCardPressed: {
    opacity: 0.7,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  actionCardPressed: {
    opacity: 0.7,
  },
  actionImage: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLight,
  },
  actionInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  actionName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  actionCategory: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  actionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs / 2,
  },
  actionBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionButton: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  quickActionPressed: {
    opacity: 0.7,
  },
  quickActionLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },
  tipCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tipText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 40,
  },
});
