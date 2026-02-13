import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

interface LoadingAnalysisProps {
  imageUri: string;
}

export function LoadingAnalysis({ imageUri }: LoadingAnalysisProps) {
  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUri }} style={styles.image} contentFit="cover" transition={200} />
        <View style={styles.overlay}>
          <View style={styles.scanLine} />
        </View>
      </View>

      <View style={styles.content}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.title}>Analyzing Image...</Text>
        <Text style={styles.subtitle}>AI is identifying the item and generating recommendations</Text>

        <View style={styles.processList}>
          <ProcessItem icon="camera" text="Image captured" completed />
          <ProcessItem icon="search" text="Identifying item" loading />
          <ProcessItem icon="science" text="Analyzing cleaning methods" />
          <ProcessItem icon="attach-money" text="Calculating costs" />
        </View>
      </View>
    </View>
  );
}

function ProcessItem({ icon, text, completed, loading }: { icon: string; text: string; completed?: boolean; loading?: boolean }) {
  return (
    <View style={styles.processItem}>
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <MaterialIcons
          name={icon as any}
          size={20}
          color={completed ? colors.success : colors.textMuted}
        />
      )}
      <Text style={[styles.processText, completed && styles.processTextCompleted]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 300,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanLine: {
    width: '100%',
    height: 3,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  processList: {
    width: '100%',
    gap: spacing.md,
  },
  processItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
  },
  processText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
  },
  processTextCompleted: {
    color: colors.text,
  },
});
