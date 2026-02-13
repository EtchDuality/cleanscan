import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.lastUpdated}>Last Updated: January 2024</Text>

        <Section title="Introduction">
          <Text style={styles.bodyText}>
            CleanScan ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our mobile application.
          </Text>
        </Section>

        <Section title="Information We Collect">
          <Text style={styles.bodyText}>
            • Account information (email address){'\n'}
            • Photos you upload for analysis{'\n'}
            • Usage data and analytics{'\n'}
            • Device information{'\n'}
            • Subscription and payment information
          </Text>
        </Section>

        <Section title="How We Use Your Information">
          <Text style={styles.bodyText}>
            We use your information to:{'\n\n'}
            • Provide cleaning recommendations via AI analysis{'\n'}
            • Improve our services and algorithms{'\n'}
            • Process subscription payments{'\n'}
            • Send important service updates{'\n'}
            • Provide customer support
          </Text>
        </Section>

        <Section title="Data Storage and Security">
          <Text style={styles.bodyText}>
            Your data is stored securely using industry-standard encryption. Photos are processed and then permanently deleted from our servers. We do not sell your personal information to third parties.
          </Text>
        </Section>

        <Section title="Your Rights">
          <Text style={styles.bodyText}>
            You have the right to:{'\n\n'}
            • Access your personal data{'\n'}
            • Request data deletion{'\n'}
            • Opt-out of marketing communications{'\n'}
            • Request data portability
          </Text>
        </Section>

        <Section title="Contact Us">
          <Text style={styles.bodyText}>
            If you have questions about this Privacy Policy, please contact us at:{'\n\n'}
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
