import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

export default function TermsOfServiceScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Last Updated: January 2024</Text>

        <Section title="Acceptance of Terms">
          <Text style={styles.bodyText}>
            By accessing and using CleanScan, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our service.
          </Text>
        </Section>

        <Section title="Description of Service">
          <Text style={styles.bodyText}>
            CleanScan provides AI-powered cleaning recommendations based on image analysis. Our service is intended for informational and educational purposes only and should not replace professional cleaning services or expert advice.
          </Text>
        </Section>

        <Section title="User Responsibilities">
          <Text style={styles.bodyText}>
            You agree to:{'\n\n'}
            • Provide accurate information{'\n'}
            • Use the service responsibly{'\n'}
            • Follow all safety recommendations{'\n'}
            • Not misuse or abuse the service{'\n'}
            • Comply with all applicable laws
          </Text>
        </Section>

        <Section title="Subscription Terms">
          <Text style={styles.bodyText}>
            Pro subscriptions renew automatically unless cancelled 24 hours before the end of the current period. You can manage subscriptions through your App Store account settings. No refunds for partial periods.
          </Text>
        </Section>

        <Section title="Disclaimer of Warranties">
          <Text style={styles.bodyText}>
            CleanScan is provided "as is" without warranties of any kind. We do not guarantee the accuracy, completeness, or usefulness of any recommendations. You assume all risks associated with following our recommendations.
          </Text>
        </Section>

        <Section title="Limitation of Liability">
          <Text style={styles.bodyText}>
            CleanScan shall not be liable for any damages arising from the use or inability to use our service, including property damage, personal injury, or financial loss.
          </Text>
        </Section>

        <Section title="Changes to Terms">
          <Text style={styles.bodyText}>
            We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.
          </Text>
        </Section>

        <Section title="Contact Information">
          <Text style={styles.bodyText}>
            For questions about these Terms of Service, please contact:{'\n\n'}
            support@cleanscan.app
          </Text>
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
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  lastUpdated: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
    marginVertical: spacing.lg,
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  bodyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: typography.sizes.md * 1.6,
  },
  bottomSpacer: {
    height: 60,
  },
});
