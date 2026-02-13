import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useEffect, useRef } from 'react';
import { colors, spacing, borderRadius } from '@/constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: any;
}

export function Skeleton({ width = '100%', height = 20, borderRadius: radius = borderRadius.sm, style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: radius,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function ScanScreenSkeleton() {
  return (
    <View style={styles.container}>
      <View style={styles.cameraArea}>
        <Skeleton width="100%" height={400} borderRadius={0} />
      </View>
      <View style={styles.controls}>
        <Skeleton width={80} height={80} borderRadius={borderRadius.full} />
        <Skeleton width={60} height={60} borderRadius={borderRadius.full} />
      </View>
    </View>
  );
}

export function ProtocolSkeleton() {
  return (
    <View style={styles.protocolContainer}>
      <Skeleton width="100%" height={300} borderRadius={0} />
      <View style={styles.protocolContent}>
        <Skeleton width="70%" height={32} style={{ marginBottom: spacing.md }} />
        <Skeleton width="40%" height={20} style={{ marginBottom: spacing.lg }} />
        
        <Skeleton width="100%" height={60} style={{ marginBottom: spacing.md }} />
        <Skeleton width="100%" height={60} style={{ marginBottom: spacing.md }} />
        <Skeleton width="100%" height={60} style={{ marginBottom: spacing.md }} />
        
        <Skeleton width="100%" height={48} style={{ marginTop: spacing.lg }} />
      </View>
    </View>
  );
}

export function GuidedModeSkeleton() {
  return (
    <View style={styles.guidedContainer}>
      <View style={styles.guidedHeader}>
        <Skeleton width="60%" height={28} />
        <Skeleton width="30%" height={20} />
      </View>
      
      <View style={styles.guidedStep}>
        <Skeleton width={40} height={40} borderRadius={borderRadius.full} />
        <View style={{ flex: 1 }}>
          <Skeleton width="90%" height={24} style={{ marginBottom: spacing.sm }} />
          <Skeleton width="70%" height={18} />
        </View>
      </View>
      
      <Skeleton width="100%" height={60} style={{ marginTop: spacing.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.surfaceLight,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cameraArea: {
    flex: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
  },
  protocolContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  protocolContent: {
    padding: spacing.lg,
  },
  guidedContainer: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  guidedHeader: {
    marginBottom: spacing.xl,
  },
  guidedStep: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
  },
});
