import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { TEST_SCENARIOS, TestScenario } from '@/services/testScenarios';
import { useCleaningAnalysis } from '@/hooks/useCleaningAnalysis';
import { AnalysisResult } from '@/components/feature/AnalysisResult';
import { LoadingAnalysis } from '@/components/feature/LoadingAnalysis';
import { GuidedCleaningMode } from '@/components/feature/GuidedCleaningMode';

export default function TestModeScreen() {
  const [selectedScenario, setSelectedScenario] = useState<TestScenario | null>(null);
  const [showGuidedMode, setShowGuidedMode] = useState(false);
  const { 
    protocol, 
    loading, 
    loadProtocolFromDetection,
    reset 
  } = useCleaningAnalysis();

  const handleRunScenario = async (scenario: TestScenario) => {
    setSelectedScenario(scenario);
    await loadProtocolFromDetection(scenario.detectionResponse);
  };

  const handleBack = () => {
    reset();
    setSelectedScenario(null);
    setShowGuidedMode(false);
  };

  const handleStartGuided = () => {
    setShowGuidedMode(true);
  };

  const handleCloseGuided = () => {
    setShowGuidedMode(false);
  };

  // Guided Mode
  if (showGuidedMode && protocol) {
    return (
      <GuidedCleaningMode
        protocol={protocol}
        onComplete={handleCloseGuided}
        onExit={handleCloseGuided}
      />
    );
  }

  // Loading
  if (loading && selectedScenario) {
    return <LoadingAnalysis imageUri={selectedScenario.imageUri} />;
  }

  // Analysis Result
  if (protocol && selectedScenario) {
    return (
      <AnalysisResult
        protocol={protocol}
        imageUri={selectedScenario.imageUri}
        onClose={handleBack}
        onStartGuided={handleStartGuided}
      />
    );
  }

  // Scenario List
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🧪 E2E Test Mode</Text>
        <Text style={styles.headerSubtitle}>
          Test entire flow without camera
        </Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.scenarioList}>
          {TEST_SCENARIOS.map((scenario) => (
            <TouchableOpacity
              key={scenario.id}
              style={styles.scenarioCard}
              onPress={() => handleRunScenario(scenario)}
              activeOpacity={0.7}
            >
              <View style={styles.scenarioHeader}>
                <Text style={styles.scenarioName}>{scenario.name}</Text>
                <MaterialIcons name="play-arrow" size={24} color={colors.primary} />
              </View>
              <Text style={styles.scenarioDescription}>
                {scenario.description}
              </Text>
              <View style={styles.scenarioMeta}>
                <Text style={styles.scenarioMetaText}>
                  Protocol: {scenario.detectionResponse.protocol_id}
                </Text>
                <Text style={styles.scenarioMetaText}>
                  Confidence: {Math.round(scenario.detectionResponse.confidence * 100)}%
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoBox}>
          <MaterialIcons name="info-outline" size={20} color={colors.info} />
          <Text style={styles.infoText}>
            Each scenario tests: Detection → Protocol → Safety Validation → Guided Mode
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
  },
  scrollView: {
    flex: 1,
  },
  scenarioList: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  scenarioCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  scenarioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  scenarioName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    flex: 1,
  },
  scenarioDescription: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.md,
  },
  scenarioMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  scenarioMetaText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  infoBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xxl,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.info,
  },
  infoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.relaxed * typography.sizes.sm,
  },
});
