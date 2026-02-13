import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useState, useEffect } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useSubscription } from '@/hooks/useSubscription';
import { featureFlags } from '@/services/featureFlags';
import { performance } from '@/services/performance';
import { analytics } from '@/services/analytics';
import { getSupabaseClient } from '@/template';

export default function QAScreen() {
  const insets = useSafeAreaInsets();
  const { isPro, isLoading, subscription } = useSubscription();
  const [flags, setFlags] = useState(featureFlags.getAllFlags());
  const [metrics, setMetrics] = useState(performance.getAllMetrics());
  const [events, setEvents] = useState<any[]>([]);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  useEffect(() => {
    checkBackendConnection();
    loadRecentEvents();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from('user_profiles').select('id').limit(1);
      
      if (error) {
        setBackendStatus('error');
      } else {
        setBackendStatus('connected');
      }
    } catch (error) {
      setBackendStatus('error');
    }
  };

  const loadRecentEvents = () => {
    // In production, this would load from analytics service
    setEvents([
      { event: 'scan_started', timestamp: Date.now() - 5000, data: { mode: 'home' } },
      { event: 'protocol_loaded', timestamp: Date.now() - 3000, data: { protocol_id: 'K001' } },
      { event: 'scan_completed', timestamp: Date.now() - 1000, data: { confidence: 0.85 } },
    ]);
  };

  const refreshMetrics = () => {
    setMetrics(performance.getAllMetrics());
  };

  const toggleFlag = async (key: string) => {
    const currentValue = flags[key as keyof typeof flags];
    await featureFlags.updateFlags({ [key]: !currentValue });
    setFlags(featureFlags.getAllFlags());
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>QA Dashboard</Text>
        <Text style={styles.subtitle}>Internal Testing Mode</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Backend Status */}
        <Section title="Backend Status">
          <StatusRow
            label="Connection"
            value={backendStatus}
            status={backendStatus === 'connected' ? 'success' : backendStatus === 'error' ? 'error' : 'warning'}
          />
          <StatusRow
            label="Environment"
            value={__DEV__ ? 'Development' : 'Production'}
            status="info"
          />
        </Section>

        {/* Subscription State */}
        <Section title="Subscription">
          <StatusRow
            label="Pro Status"
            value={isLoading ? 'Loading...' : isPro ? 'ACTIVE' : 'FREE'}
            status={isPro ? 'success' : 'info'}
          />
          {subscription && (
            <>
              <InfoRow label="Product ID" value={subscription.productIdentifier} />
              <InfoRow label="Period Type" value={subscription.periodType} />
              <InfoRow
                label="Expiration"
                value={new Date(subscription.expiresDate).toLocaleDateString()}
              />
            </>
          )}
        </Section>

        {/* Performance Metrics */}
        <Section title="Performance Metrics">
          {metrics.scan_time && (
            <InfoRow label="Last Scan Time" value={`${metrics.scan_time}ms`} />
          )}
          {metrics.protocol_render_time && (
            <InfoRow label="Protocol Render" value={`${metrics.protocol_render_time}ms`} />
          )}
          {metrics.guided_completion_time && (
            <InfoRow label="Guided Mode Duration" value={`${Math.round(metrics.guided_completion_time / 1000)}s`} />
          )}
          <Pressable onPress={refreshMetrics} style={styles.refreshButton}>
            <Text style={styles.refreshButtonText}>Refresh Metrics</Text>
          </Pressable>
        </Section>

        {/* Feature Flags */}
        <Section title="Feature Flags">
          {Object.entries(flags).map(([key, value]) => (
            <FlagRow
              key={key}
              label={key}
              value={value}
              onToggle={() => toggleFlag(key)}
            />
          ))}
        </Section>

        {/* Recent Events */}
        <Section title="Recent Analytics Events">
          {events.map((event, index) => (
            <EventRow key={index} event={event} />
          ))}
        </Section>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function StatusRow({ label, value, status }: { label: string; value: string; status: 'success' | 'error' | 'warning' | 'info' }) {
  const statusColors = {
    success: colors.success,
    error: colors.danger,
    warning: colors.warning,
    info: colors.info,
  };

  return (
    <View style={styles.statusRow}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.statusBadge, { backgroundColor: statusColors[status] + '20' }]}>
        <Text style={[styles.statusText, { color: statusColors[status] }]}>
          {value.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

function FlagRow({ label, value, onToggle }: { label: string; value: any; onToggle: () => void }) {
  const isBool = typeof value === 'boolean';

  return (
    <View style={styles.flagRow}>
      <Text style={styles.flagLabel}>{label}</Text>
      {isBool ? (
        <Pressable onPress={onToggle} style={styles.toggle}>
          <View style={[styles.toggleTrack, value && styles.toggleTrackActive]}>
            <View style={[styles.toggleThumb, value && styles.toggleThumbActive]} />
          </View>
        </Pressable>
      ) : (
        <Text style={styles.flagValue}>{String(value)}</Text>
      )}
    </View>
  );
}

function EventRow({ event }: { event: any }) {
  const timeAgo = Math.round((Date.now() - event.timestamp) / 1000);

  return (
    <View style={styles.eventRow}>
      <View style={styles.eventHeader}>
        <Text style={styles.eventName}>{event.event}</Text>
        <Text style={styles.eventTime}>{timeAgo}s ago</Text>
      </View>
      {event.data && (
        <Text style={styles.eventData}>{JSON.stringify(event.data, null, 2)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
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
    color: colors.warning,
    marginTop: spacing.xs,
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  value: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    fontWeight: typography.weights.medium,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  flagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  flagLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    flex: 1,
  },
  flagValue: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  toggle: {
    padding: spacing.xs,
  },
  toggleTrack: {
    width: 44,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleTrackActive: {
    backgroundColor: colors.primary,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  eventRow: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  eventName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  eventTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  eventData: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
  refreshButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.primary + '20',
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  refreshButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.primary,
  },
  bottomSpacer: {
    height: 60,
  },
});
