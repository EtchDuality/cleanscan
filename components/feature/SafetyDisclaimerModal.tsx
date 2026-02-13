import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

interface SafetyDisclaimerModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function SafetyDisclaimerModal({ visible, onAccept, onDecline }: SafetyDisclaimerModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onDecline}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <MaterialIcons name="shield" size={48} color={colors.warning} />
          <Text style={styles.headerTitle}>Safety Disclaimer</Text>
          <Text style={styles.headerSubtitle}>Please read carefully before continuing</Text>
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="info" size={24} color={colors.primary} />
              <Text style={styles.sectionTitle}>Important Information</Text>
            </View>
            <Text style={styles.sectionText}>
              CleanScan provides AI-powered cleaning recommendations based on image analysis. While we strive for accuracy, our recommendations should be considered educational guidance, not professional advice.
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="warning" size={24} color={colors.warning} />
              <Text style={styles.sectionTitle}>Your Responsibilities</Text>
            </View>
            <View style={styles.bulletList}>
              <BulletPoint text="Always verify material identification before applying any chemicals" />
              <BulletPoint text="Perform spot tests in hidden areas before full application" />
              <BulletPoint text="Read and follow all product label instructions and safety warnings" />
              <BulletPoint text="Use proper personal protective equipment (PPE) as recommended" />
              <BulletPoint text="Ensure adequate ventilation when working with chemicals" />
              <BulletPoint text="Keep all cleaning products away from children and pets" />
              <BulletPoint text="Never mix chemicals unless explicitly instructed by manufacturers" />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="cancel" size={24} color={colors.danger} />
              <Text style={styles.sectionTitle}>Limitations of Liability</Text>
            </View>
            <Text style={styles.sectionText}>
              CleanScan and its creators are not responsible for any damage, injury, or loss resulting from the use of our recommendations. You assume all risks associated with cleaning activities.
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialIcons name="local-hospital" size={24} color={colors.danger} />
              <Text style={styles.sectionTitle}>In Case of Emergency</Text>
            </View>
            <View style={styles.bulletList}>
              <BulletPoint text="If chemical exposure occurs, contact Poison Control immediately" />
              <BulletPoint text="For serious injuries, call emergency services (911)" />
              <BulletPoint text="For professional damage assessment, consult licensed specialists" />
            </View>
          </View>

          <View style={styles.acknowledgment}>
            <MaterialIcons name="verified" size={28} color={colors.success} />
            <Text style={styles.acknowledgmentText}>
              By tapping "I Understand", you acknowledge that you have read and understood this disclaimer, and you accept full responsibility for your cleaning activities.
            </Text>
          </View>
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={onDecline}
            style={({ pressed }) => [
              styles.declineButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.declineButtonText}>Decline</Text>
          </Pressable>

          <Pressable
            onPress={onAccept}
            style={({ pressed }) => [
              styles.acceptButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.acceptButtonText}>I Understand</Text>
            <MaterialIcons name="check-circle" size={24} color={colors.background} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function BulletPoint({ text }: { text: string }) {
  return (
    <View style={styles.bulletItem}>
      <View style={styles.bullet} />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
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
  headerTitle: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  sectionText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: typography.sizes.md * 1.6,
  },
  bulletList: {
    gap: spacing.sm,
  },
  bulletItem: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: typography.sizes.md * 1.5,
  },
  acknowledgment: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    margin: spacing.lg,
    backgroundColor: colors.success + '15',
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  acknowledgmentText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: typography.sizes.md * 1.6,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  declineButton: {
    flex: 1,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  declineButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  acceptButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  acceptButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
