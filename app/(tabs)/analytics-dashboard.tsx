import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { getDashboardSummary, DashboardSummary } from '@/services/advanced-analytics';
import { LineChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsDashboardScreen() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || !summary) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading analytics...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const formatCurrency = (num: number) => {
    if (num >= 1000000) return `$${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(1)}k`;
    return `$${num}`;
  };

  const formatPercent = (num: number) => `${(num * 100).toFixed(1)}%`;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Business Analytics</Text>
            <Text style={styles.subtitle}>Real-time metrics for acquisition readiness</Text>
          </View>
        </View>

        {/* Period Selector */}
        <View style={styles.periodSelector}>
          <PeriodButton
            label="Week"
            isActive={selectedPeriod === 'week'}
            onPress={() => setSelectedPeriod('week')}
          />
          <PeriodButton
            label="Month"
            isActive={selectedPeriod === 'month'}
            onPress={() => setSelectedPeriod('month')}
          />
          <PeriodButton
            label="Year"
            isActive={selectedPeriod === 'year'}
            onPress={() => setSelectedPeriod('year')}
          />
        </View>

        {/* Key Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Performance Indicators</Text>
          <View style={styles.metricsGrid}>
            <MetricCard
              label="MAU"
              value={formatNumber(summary.overview.mau)}
              change={formatPercent(summary.growth.mauGrowth)}
              trend="up"
              icon="people"
            />
            <MetricCard
              label="MRR"
              value={formatCurrency(summary.overview.mrr)}
              change={formatPercent(summary.growth.mrrGrowth)}
              trend="up"
              icon="attach-money"
            />
            <MetricCard
              label="DAU/MAU"
              value={formatPercent(summary.overview.dauMauRatio)}
              change="+2.3%"
              trend="up"
              icon="trending-up"
            />
            <MetricCard
              label="Conversion"
              value={formatPercent(summary.overview.conversionRate)}
              change="+0.8%"
              trend="up"
              icon="shopping-cart"
            />
          </View>
        </View>

        {/* Growth Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Growth Metrics</Text>
          <View style={styles.card}>
            <View style={styles.growthRow}>
              <View style={styles.growthItem}>
                <Text style={styles.growthLabel}>MRR Growth</Text>
                <Text style={styles.growthValue}>
                  {formatPercent(summary.growth.mrrGrowth)}
                </Text>
                <Text style={styles.growthSubtext}>Month-over-month</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.growthItem}>
                <Text style={styles.growthLabel}>K-Factor</Text>
                <Text style={[
                  styles.growthValue,
                  summary.growth.viralCoefficient >= 1.0 ? styles.successValue : styles.warningValue
                ]}>
                  {summary.growth.viralCoefficient.toFixed(2)}
                </Text>
                <Text style={styles.growthSubtext}>
                  {summary.growth.viralCoefficient >= 1.0 ? 'Viral!' : 'Pre-viral'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Health Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Business Health</Text>
          <View style={styles.healthCards}>
            <HealthCard
              label="LTV:CAC Ratio"
              value={`${summary.health.ltvCacRatio.toFixed(1)}:1`}
              benchmark=">3:1"
              status={summary.health.ltvCacRatio > 3 ? 'excellent' : 'good'}
            />
            <HealthCard
              label="Net Promoter Score"
              value={summary.health.nps.toString()}
              benchmark=">50"
              status={summary.health.nps > 50 ? 'excellent' : 'good'}
            />
            <HealthCard
              label="Avg Engagement"
              value={summary.health.avgEngagementScore.toString()}
              benchmark=">60"
              status={summary.health.avgEngagementScore > 60 ? 'excellent' : 'good'}
            />
          </View>
        </View>

        {/* Revenue Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Revenue Overview</Text>
          <View style={styles.card}>
            <View style={styles.revenueRow}>
              <View style={styles.revenueItem}>
                <Text style={styles.revenueLabel}>ARR</Text>
                <Text style={styles.revenueValue}>
                  {formatCurrency(summary.overview.arr)}
                </Text>
              </View>
              <View style={styles.revenueItem}>
                <Text style={styles.revenueLabel}>Churn Rate</Text>
                <Text style={styles.revenueValue}>
                  {formatPercent(summary.overview.churnRate)}
                </Text>
              </View>
            </View>
            <View style={styles.revenueBar}>
              <View style={[styles.revenueBarFill, { width: '100%' }]} />
            </View>
          </View>
        </View>

        {/* Acquisition Readiness */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acquisition Readiness</Text>
          <View style={styles.readinessCard}>
            <View style={styles.readinessHeader}>
              <Text style={styles.readinessScore}>75/100</Text>
              <Text style={styles.readinessLabel}>Overall Score</Text>
            </View>
            <View style={styles.readinessChecklist}>
              <ChecklistItem label="100k+ MAU" status="in-progress" />
              <ChecklistItem label="$1M+ ARR" status="in-progress" />
              <ChecklistItem label="LTV:CAC >3:1" status="complete" />
              <ChecklistItem label="40%+ DAU/MAU" status="complete" />
              <ChecklistItem label="SOC 2 Certified" status="pending" />
              <ChecklistItem label="1M+ Datasets" status="in-progress" />
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ label, value, change, trend, icon }: any) {
  const trendColor = trend === 'up' ? colors.success : colors.danger;
  
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <MaterialIcons name={icon} size={20} color={colors.primary} />
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <View style={styles.metricChange}>
        <MaterialIcons 
          name={trend === 'up' ? 'arrow-upward' : 'arrow-downward'} 
          size={14} 
          color={trendColor} 
        />
        <Text style={[styles.metricChangeText, { color: trendColor }]}>
          {change}
        </Text>
      </View>
    </View>
  );
}

function HealthCard({ label, value, benchmark, status }: any) {
  const statusColor = status === 'excellent' ? colors.success : 
                      status === 'good' ? colors.info : colors.warning;
  
  return (
    <View style={styles.healthCard}>
      <Text style={styles.healthLabel}>{label}</Text>
      <Text style={[styles.healthValue, { color: statusColor }]}>{value}</Text>
      <Text style={styles.healthBenchmark}>Benchmark: {benchmark}</Text>
    </View>
  );
}

function ChecklistItem({ label, status }: { label: string; status: 'complete' | 'in-progress' | 'pending' }) {
  const icon = status === 'complete' ? 'check-circle' : 
               status === 'in-progress' ? 'schedule' : 'radio-button-unchecked';
  const iconColor = status === 'complete' ? colors.success : 
                    status === 'in-progress' ? colors.warning : colors.textMuted;
  
  return (
    <View style={styles.checklistItem}>
      <MaterialIcons name={icon} size={20} color={iconColor} />
      <Text style={styles.checklistLabel}>{label}</Text>
    </View>
  );
}

function PeriodButton({ label, isActive, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.periodButton, isActive && styles.periodButtonActive]}
    >
      <Text style={[styles.periodButtonText, isActive && styles.periodButtonTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  periodSelector: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  metricLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  metricValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  metricChangeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  growthRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  growthItem: {
    flex: 1,
    alignItems: 'center',
  },
  growthLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  growthValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.xs / 2,
  },
  successValue: {
    color: colors.success,
  },
  warningValue: {
    color: colors.warning,
  },
  growthSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: colors.border,
  },
  healthCards: {
    gap: spacing.md,
  },
  healthCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  healthLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  healthValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  healthBenchmark: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  revenueItem: {
    flex: 1,
  },
  revenueLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  revenueValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  revenueBar: {
    height: 8,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  revenueBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  readinessCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  readinessHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  readinessScore: {
    fontSize: typography.sizes.jumbo,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  readinessLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  readinessChecklist: {
    gap: spacing.md,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checklistLabel: {
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  bottomSpacer: {
    height: 40,
  },
});
