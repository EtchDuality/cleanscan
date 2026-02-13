import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useGuidedMode } from '@/hooks/useGuidedMode';
import { useSubscription } from '@/hooks/useSubscription';
import { ProtocolStep } from '@/services/protocolLibrary';
import { PaywallModal } from './PaywallModal';
import { CleaningRecommendation } from '@/services/cleaningAnalysis';

interface GuidedCleaningModeProps {
  steps?: ProtocolStep[];
  protocolTitle?: string;
  protocol?: CleaningRecommendation;
  onComplete: () => void;
  onExit: () => void;
}

export function GuidedCleaningMode({ 
  steps, 
  protocolTitle, 
  protocol,
  onComplete, 
  onExit 
}: GuidedCleaningModeProps) {
  const { isPro } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);

  // Extract steps and title from protocol if provided
  const actualSteps = steps || (protocol?.detailedSteps as ProtocolStep[]) || [];
  const actualTitle = protocolTitle || protocol?.title || 'Cleaning Protocol';
  const requiresPro = protocol?.pro_required || false;

  // Check Pro gate
  if (requiresPro && !isPro) {
    return (
      <>
        <SafeAreaView style={styles.container} edges={['top']}>
          <View style={styles.paywallContainer}>
            <MaterialIcons name="workspace-premium" size={100} color={colors.warning} />
            <Text style={styles.paywallTitle}>Pro Feature</Text>
            <Text style={styles.paywallMessage}>
              Guided Cleaning Mode requires a Pro subscription.
            </Text>
            <Pressable
              onPress={() => setShowPaywall(true)}
              style={({ pressed }) => [
                styles.upgradeButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
            </Pressable>
            <Pressable
              onPress={onExit}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </SafeAreaView>
        <PaywallModal
          visible={showPaywall}
          onClose={() => {
            setShowPaywall(false);
            onExit();
          }}
          feature="Guided Cleaning Mode"
          reason="Step-by-step cleaning guidance with timers and safety reminders"
        />
      </>
    );
  }
  const insets = useSafeAreaInsets();
  const {
    currentStep,
    currentStepIndex,
    isActive,
    isPaused,
    timeRemaining,
    hasTimer,
    totalSteps,
    progress,
    isLastStep,
    isFirstStep,
    start,
    stop,
    pause,
    resume,
    nextStep,
    previousStep,
    skipTimer,
    formatTime,
  } = useGuidedMode(actualSteps);

  const handleNext = () => {
    const hasMore = nextStep();
    if (!hasMore) {
      // Completed all steps
      onComplete();
    }
  };

  const handleExit = () => {
    stop();
    onExit();
  };

  if (!isActive) {
    // Start screen
    return (
      <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
        <View style={styles.header}>
          <Pressable onPress={onExit} style={styles.closeButton}>
            <MaterialIcons name="close" size={28} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.startScreen}>
            <MaterialIcons name="play-circle-outline" size={100} color={colors.primary} />
            <Text style={styles.startTitle}>Ready to Start?</Text>
            <Text style={styles.startSubtitle}>{actualTitle}</Text>
            <Text style={styles.startSteps}>{totalSteps} steps</Text>

            <View style={styles.startFeatures}>
              <FeatureItem icon="timer" text="Step-by-step guidance" />
              <FeatureItem icon="notifications-active" text="Timer alerts for dwell times" />
              <FeatureItem icon="verified" text="Safety reminders" />
            </View>

            <Pressable
              onPress={start}
              style={({ pressed }) => [
                styles.startButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.startButtonText}>Start Guided Cleaning</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Guided mode active
  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
      {/* Header with progress */}
      <View style={styles.header}>
        <Pressable onPress={handleExit} style={styles.closeButton}>
          <MaterialIcons name="close" size={28} color={colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.stepCount}>
            Step {currentStepIndex + 1} of {totalSteps}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>
        <View style={styles.placeholder} />
      </View>

      {/* Current Step */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stepCard}>
          <View style={styles.stepNumber}>
            <Text style={styles.stepNumberText}>{currentStep?.step_number || currentStepIndex + 1}</Text>
          </View>

          <Text style={styles.stepInstruction}>
            {currentStep?.instruction || 'No instruction available'}
          </Text>

          {currentStep?.caution_note && (
            <View style={styles.cautionBox}>
              <MaterialIcons name="warning" size={20} color={colors.warning} />
              <Text style={styles.cautionText}>{currentStep.caution_note}</Text>
            </View>
          )}

          {hasTimer && timeRemaining > 0 && (
            <View style={styles.timerContainer}>
              <MaterialIcons name="timer" size={48} color={colors.primary} />
              <Text style={styles.timerText}>{formatTime(timeRemaining)}</Text>
              <Text style={styles.timerLabel}>Time Remaining</Text>
              
              <View style={styles.timerActions}>
                {!isPaused ? (
                  <Pressable
                    onPress={pause}
                    style={({ pressed }) => [
                      styles.timerButton,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <MaterialIcons name="pause" size={24} color={colors.primary} />
                    <Text style={styles.timerButtonText}>Pause</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={resume}
                    style={({ pressed }) => [
                      styles.timerButton,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <MaterialIcons name="play-arrow" size={24} color={colors.primary} />
                    <Text style={styles.timerButtonText}>Resume</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={skipTimer}
                  style={({ pressed }) => [
                    styles.timerButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <MaterialIcons name="skip-next" size={24} color={colors.textSecondary} />
                  <Text style={styles.timerButtonText}>Skip</Text>
                </Pressable>
              </View>
            </View>
          )}

          {hasTimer && timeRemaining === 0 && (
            <View style={styles.timerComplete}>
              <MaterialIcons name="check-circle" size={48} color={colors.success} />
              <Text style={styles.timerCompleteText}>Timer Complete!</Text>
              <Text style={styles.timerCompleteSubtext}>Ready to move to next step</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Navigation Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable
          onPress={previousStep}
          disabled={isFirstStep}
          style={({ pressed }) => [
            styles.navButton,
            isFirstStep && styles.navButtonDisabled,
            pressed && !isFirstStep && styles.buttonPressed,
          ]}
        >
          <MaterialIcons 
            name="arrow-back" 
            size={24} 
            color={isFirstStep ? colors.textMuted : colors.text} 
          />
          <Text style={[
            styles.navButtonText,
            isFirstStep && styles.navButtonTextDisabled,
          ]}>
            Previous
          </Text>
        </Pressable>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.nextButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.nextButtonText}>
            {isLastStep ? 'Complete' : 'Next Step'}
          </Text>
          <MaterialIcons 
            name={isLastStep ? 'check' : 'arrow-forward'} 
            size={24} 
            color={colors.background} 
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.featureItem}>
      <MaterialIcons name={icon as any} size={20} color={colors.success} />
      <Text style={styles.featureText}>{text}</Text>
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
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  stepCount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  placeholder: {
    width: 44,
  },
  content: {
    flex: 1,
  },
  startScreen: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.lg,
    paddingTop: spacing.xxxl,
  },
  startTitle: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  startSubtitle: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  startSteps: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  startFeatures: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  startButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    borderRadius: borderRadius.md,
  },
  startButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  stepCard: {
    margin: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    gap: spacing.lg,
  },
  stepNumber: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  stepNumberText: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  stepInstruction: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.medium,
    color: colors.text,
    lineHeight: 32,
    textAlign: 'center',
  },
  cautionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.warning + '20',
    borderRadius: borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  cautionText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 22,
  },
  timerContainer: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.md,
  },
  timerText: {
    fontSize: 56,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  timerActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  timerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
  },
  timerButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text,
  },
  timerComplete: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    backgroundColor: colors.success + '10',
    borderRadius: borderRadius.md,
  },
  timerCompleteText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.success,
  },
  timerCompleteSubtext: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navButtonDisabled: {
    opacity: 0.4,
  },
  navButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  navButtonTextDisabled: {
    color: colors.textMuted,
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  nextButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  paywallContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  paywallTitle: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  paywallMessage: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.sizes.lg * 1.6,
  },
  upgradeButton: {
    marginTop: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xxl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  upgradeButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  cancelButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  cancelButtonText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
});
