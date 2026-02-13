import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useOnboarding } from '@/hooks/useOnboarding';
import { SafetyDisclaimerModal } from '@/components/feature/SafetyDisclaimerModal';

const ONBOARDING_SCREENS = [
  {
    id: 1,
    icon: 'camera-alt',
    title: 'Scan Any Surface',
    description: 'Take a photo of anything that needs cleaning - countertops, appliances, furniture, or equipment',
    image: 'https://images.unsplash.com/photo-1556911073-38141963c9e0?w=800',
  },
  {
    id: 2,
    icon: 'psychology',
    title: 'AI Detects & Analyzes',
    description: 'Our AI identifies the material, mess type, and severity, then selects the safest cleaning protocol',
    image: 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=800',
  },
  {
    id: 3,
    icon: 'verified-user',
    title: 'Safety-First Guidance',
    description: 'Step-by-step instructions with safety gates, timers, and professional-grade protocols',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const router = useRouter();
  const { completeOnboarding, acceptSafetyDisclaimer } = useOnboarding();

  const currentScreen = ONBOARDING_SCREENS[currentIndex];
  const isLastScreen = currentIndex === ONBOARDING_SCREENS.length - 1;

  const handleNext = () => {
    if (isLastScreen) {
      setShowDisclaimer(true);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleSkip = async () => {
    setShowDisclaimer(true);
  };

  const handleDisclaimerAccept = async () => {
    await acceptSafetyDisclaimer();
    await completeOnboarding();
    router.replace('/login');
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Skip Button */}
      {!isLastScreen && (
        <Pressable onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      )}

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentScreen.image }}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.iconOverlay}>
            <MaterialIcons 
              name={currentScreen.icon as any} 
              size={80} 
              color={colors.primary} 
            />
          </View>
        </View>

        <View style={styles.textContent}>
          <Text style={styles.title}>{currentScreen.title}</Text>
          <Text style={styles.description}>{currentScreen.description}</Text>
        </View>

        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {ONBOARDING_SCREENS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Navigation */}
      <View style={styles.navigation}>
        {currentIndex > 0 && (
          <Pressable
            onPress={handlePrevious}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        )}

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.nextButton,
            currentIndex === 0 && styles.nextButtonFull,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.nextButtonText}>
            {isLastScreen ? 'Get Started' : 'Next'}
          </Text>
          <MaterialIcons 
            name={isLastScreen ? 'check' : 'arrow-forward'} 
            size={24} 
            color={colors.background} 
          />
        </Pressable>
      </View>

      {/* Safety Disclaimer Modal */}
      <SafetyDisclaimerModal
        visible={showDisclaimer}
        onAccept={handleDisclaimerAccept}
        onDecline={() => setShowDisclaimer(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  skipButton: {
    alignSelf: 'flex-end',
    padding: spacing.lg,
  },
  skipText: {
    fontSize: typography.sizes.md,
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    marginBottom: spacing.xl,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  iconOverlay: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.lg,
    width: 100,
    height: 100,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  textContent: {
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.sizes.lg,
    color: colors.textSecondary,
    lineHeight: typography.sizes.lg * 1.6,
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xxl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.primary,
  },
  navigation: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  nextButtonFull: {
    flex: 1,
  },
  nextButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
