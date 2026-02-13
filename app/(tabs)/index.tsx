import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { CameraCapture } from '@/components/feature/CameraCapture';
import { SavedRecipes } from '@/components/feature/SavedRecipes';
import { ScanHistory } from '@/components/feature/ScanHistory';
import { AnalysisResult } from '@/components/feature/AnalysisResult';
import { LoadingAnalysis } from '@/components/feature/LoadingAnalysis';
import { GuidedCleaningMode } from '@/components/feature/GuidedCleaningMode';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useLifestyleMode } from '@/hooks/useLifestyleMode';
import { useCamera } from '@/hooks/useCamera';
import { useCleaningAnalysis } from '@/hooks/useCleaningAnalysis';
import { analytics } from '@/services/analytics';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeView, setActiveView] = useState<'scan' | 'recipes' | 'history' | 'guided'>('scan');
  const [guidedModeActive, setGuidedModeActive] = useState(false);
  const { currentMode, profile } = useLifestyleMode();
  const { capturePhoto, pickFromGallery, imageUri, resetImage } = useCamera();
  const { isAnalyzing, result, error, analyze, reset: resetAnalysis } = useCleaningAnalysis();
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    analytics.trackScreen('Home');
  }, []);
  
  // Auto-analyze when image is captured
  useEffect(() => {
    if (imageUri && !result && !isAnalyzing) {
      handleAnalyze();
    }
  }, [imageUri]);
  
  const handleAnalyze = async () => {
    if (!imageUri) return;
    const analysisResult = await analyze(imageUri, currentMode);
    if (analysisResult) {
      setShowResult(true);
      analytics.trackEvent('scan_completed', {
        mode: currentMode,
        confidence: analysisResult.confidence,
        protocol_id: analysisResult.protocol_id,
      });
    }
  };
  
  const handleReset = () => {
    resetImage();
    resetAnalysis();
    setShowResult(false);
    setGuidedModeActive(false);
    setActiveView('scan');
  };
  
  const handleStartGuidedMode = () => {
    setGuidedModeActive(true);
    setActiveView('guided');
  };
  
  const handleGuidedModeComplete = () => {
    analytics.trackEvent('guided_mode_completed', {
      protocol_id: result?.protocol_id,
      total_steps: result?.detailedSteps.length,
    });
    setGuidedModeActive(false);
    setActiveView('scan');
    handleReset();
  };
  
  const handleGuidedModeExit = () => {
    setGuidedModeActive(false);
    setActiveView('scan');
  };
  
  const handleTakePhoto = async () => {
    await capturePhoto();
  };
  
  const handlePickFromGallery = async () => {
    await pickFromGallery();
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>CleanScan</Text>
          <Text style={styles.modeIndicator}>{currentMode}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}
        >
          <MaterialIcons name="person" size={28} color={colors.primary} />
        </Pressable>
      </View>

      {/* View Switcher */}
      <View style={styles.viewSwitcher}>
        <ViewTab
          label="Scan"
          icon="camera-alt"
          isActive={activeView === 'scan'}
          onPress={() => setActiveView('scan')}
        />
        <ViewTab
          label="Recipes"
          icon="bookmark"
          isActive={activeView === 'recipes'}
          onPress={() => setActiveView('recipes')}
        />
        <ViewTab
          label="History"
          icon="history"
          isActive={activeView === 'history'}
          onPress={() => setActiveView('history')}
        />
      </View>

      {/* Content */}
      {activeView === 'guided' && guidedModeActive && result && (
        <GuidedCleaningMode
          steps={result.detailedSteps.map((step, index) => ({
            step_number: typeof step === 'string' ? index + 1 : step.step_number || step.number || index + 1,
            instruction: typeof step === 'string' ? step : step.instruction || step.action || '',
            dwell_time_seconds: typeof step === 'string' ? undefined : step.dwell_time_seconds,
            caution_note: typeof step === 'string' ? undefined : step.caution_note,
          }))}
          protocolTitle={result.title || result.itemIdentified}
          onComplete={handleGuidedModeComplete}
          onExit={handleGuidedModeExit}
        />
      )}
      {activeView === 'scan' && (
        <>
          {!imageUri && !result && (
            <CameraCapture 
              onTakePhoto={handleTakePhoto}
              onPickFromGallery={handlePickFromGallery}
              isLoading={isAnalyzing}
            />
          )}
          {imageUri && isAnalyzing && <LoadingAnalysis />}
          {showResult && result && imageUri && (
            <AnalysisResult 
              result={result}
              imageUri={imageUri}
              onReset={handleReset}
              onRequestFallback={handleReset}
              onStartGuidedMode={handleStartGuidedMode}
            />
          )}
          {error && (
            <View style={styles.errorContainer}>
              <MaterialIcons name="error" size={48} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={handleReset} style={styles.retryButton}>
                <Text style={styles.retryButtonText}>Try Again</Text>
              </Pressable>
            </View>
          )}
        </>
      )}
      {activeView === 'recipes' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <SavedRecipes />
        </ScrollView>
      )}
      {activeView === 'history' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <ScanHistory />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function ViewTab({
  label,
  icon,
  isActive,
  onPress,
}: {
  label: string;
  icon: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.viewTab, isActive && styles.viewTabActive]}
    >
      <MaterialIcons
        name={icon as any}
        size={20}
        color={isActive ? colors.primary : colors.textMuted}
      />
      <Text style={[styles.viewTabText, isActive && styles.viewTabTextActive]}>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  greeting: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  modeIndicator: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    marginTop: 2,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewSwitcher: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  viewTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
  },
  viewTabActive: {
    backgroundColor: colors.primary + '15',
  },
  viewTabText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
  },
  viewTabTextActive: {
    color: colors.primary,
  },
  content: {
    flex: 1,
  },
  pressed: {
    opacity: 0.6,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorText: {
    fontSize: typography.sizes.md,
    color: colors.danger,
    textAlign: 'center',
  },
  retryButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  retryButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
});
