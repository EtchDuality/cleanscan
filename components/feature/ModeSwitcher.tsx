import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { LIFESTYLE_MODES, LifestyleMode } from '@/services/lifestyleModes';
import Animated, { FadeIn, FadeOut, Layout } from 'react-native-reanimated';

interface ModeSwitcherProps {
  currentMode: LifestyleMode;
  activeModes: LifestyleMode[];
  onModeSelect: (mode: LifestyleMode) => void;
}

export function ModeSwitcher({ currentMode, activeModes, onModeSelect }: ModeSwitcherProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Modes</Text>
      <Text style={styles.subtitle}>Switch between your active lifestyle modes</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.modesList}
      >
        {activeModes.map((modeId) => {
          const mode = LIFESTYLE_MODES[modeId];
          const isActive = modeId === currentMode;

          return (
            <Animated.View
              key={modeId}
              entering={FadeIn}
              exiting={FadeOut}
              layout={Layout.springify()}
            >
              <Pressable
                onPress={() => onModeSelect(modeId)}
                style={({ pressed }) => [
                  styles.modeCard,
                  isActive && { borderColor: mode.primaryColor, borderWidth: 3 },
                  pressed && styles.modeCardPressed,
                ]}
              >
                {isActive && (
                  <View style={[styles.activeIndicator, { backgroundColor: mode.primaryColor }]}>
                    <MaterialIcons name="check-circle" size={18} color="#FFFFFF" />
                  </View>
                )}

                <View style={[styles.modeIcon, { backgroundColor: mode.primaryColor + '20' }]}>
                  <MaterialIcons name={mode.icon as any} size={32} color={mode.primaryColor} />
                </View>

                <Text style={styles.modeName}>{mode.name}</Text>
                <Text style={styles.modeDesc} numberOfLines={2}>
                  {mode.description}
                </Text>

                {isActive && (
                  <View style={[styles.activeBadge, { backgroundColor: mode.primaryColor }]}>
                    <Text style={styles.activeBadgeText}>ACTIVE</Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  modesList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  modeCard: {
    width: 160,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
  },
  modeCardPressed: {
    opacity: 0.7,
  },
  activeIndicator: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  modeName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modeDesc: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  activeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  activeBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
});
