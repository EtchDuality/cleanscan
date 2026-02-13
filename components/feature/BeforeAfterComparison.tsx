import { View, Text, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { captureRef } from 'react-native-view-shot';
import { useRef, useState } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { SocialShareModal } from './SocialShareModal';
import { CleaningRecommendation } from '@/services/cleaningAnalysis';

interface BeforeAfterComparisonProps {
  beforeImageUri: string;
  afterImageUri: string;
  itemName: string;
  recommendation: CleaningRecommendation;
  onClose?: () => void;
}

export function BeforeAfterComparison({
  beforeImageUri,
  afterImageUri,
  itemName,
  recommendation,
  onClose,
}: BeforeAfterComparisonProps) {
  const viewRef = useRef<View>(null);
  const [showSocialShare, setShowSocialShare] = useState(false);

  const handleShare = async () => {
    try {
      if (!viewRef.current) return;

      // Capture the comparison view as an image
      const uri = await captureRef(viewRef, {
        format: 'jpg',
        quality: 0.9,
      });

      const shareAvailable = await Sharing.isAvailableAsync();
      
      if (shareAvailable) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/jpeg',
          dialogTitle: `Share ${itemName} cleaning results`,
        });
      } else {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to share:', error);
      Alert.alert('Error', 'Failed to share image. Please try again.');
    }
  };

  const handleSaveToGallery = async () => {
    try {
      if (!viewRef.current) return;

      const uri = await captureRef(viewRef, {
        format: 'jpg',
        quality: 0.9,
      });

      // On mobile, save to device gallery
      if (Platform.OS !== 'web') {
        const { default: MediaLibrary } = await import('expo-media-library');
        const { status } = await MediaLibrary.requestPermissionsAsync();
        
        if (status === 'granted') {
          await MediaLibrary.saveToLibraryAsync(uri);
          Alert.alert('Success', 'Before/After comparison saved to gallery!');
        } else {
          Alert.alert('Permission Required', 'Please enable gallery access to save images');
        }
      }
    } catch (error) {
      console.error('Failed to save:', error);
      Alert.alert('Error', 'Failed to save image. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Before & After</Text>
        {onClose && (
          <Pressable onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </Pressable>
        )}
      </View>

      {/* Comparison View */}
      <View style={styles.comparisonContainer} ref={viewRef} collapsable={false}>
        <View style={styles.imageRow}>
          {/* Before */}
          <View style={styles.imageContainer}>
            <View style={styles.labelContainer}>
              <MaterialIcons name="cleaning-services" size={16} color={colors.danger} />
              <Text style={styles.label}>BEFORE</Text>
            </View>
            <Image
              source={{ uri: beforeImageUri }}
              style={styles.image}
              contentFit="cover"
            />
          </View>

          {/* After */}
          <View style={styles.imageContainer}>
            <View style={[styles.labelContainer, styles.labelAfter]}>
              <MaterialIcons name="check-circle" size={16} color={colors.success} />
              <Text style={styles.label}>AFTER</Text>
            </View>
            <Image
              source={{ uri: afterImageUri }}
              style={styles.image}
              contentFit="cover"
            />
          </View>
        </View>

        {/* Item Name */}
        <View style={styles.nameContainer}>
          <Text style={styles.itemName}>{itemName}</Text>
          <Text style={styles.subtitle}>Cleaned with CleanScan</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Pressable
          onPress={() => setShowSocialShare(true)}
          style={({ pressed }) => [
            styles.actionButton,
            styles.socialButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <MaterialIcons name="photo-camera" size={24} color="#FFFFFF" />
          <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Social Media</Text>
        </Pressable>

        <Pressable
          onPress={handleShare}
          style={({ pressed }) => [
            styles.actionButton,
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <MaterialIcons name="share" size={20} color={colors.primary} />
          <Text style={[styles.buttonText, { color: colors.primary }]}>Share</Text>
        </Pressable>

        <Pressable
          onPress={handleSaveToGallery}
          style={({ pressed }) => [
            styles.actionButton,
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <MaterialIcons name="save-alt" size={20} color={colors.primary} />
          <Text style={[styles.buttonText, { color: colors.primary }]}>Save</Text>
        </Pressable>
      </View>

      <Text style={styles.helpText}>
        Choose platform-optimized sharing or quick save to gallery
      </Text>

      {/* Social Share Modal */}
      <SocialShareModal
        visible={showSocialShare}
        onClose={() => setShowSocialShare(false)}
        beforeImageUri={beforeImageUri}
        afterImageUri={afterImageUri}
        itemName={itemName}
        recommendation={recommendation}
      />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  closeButton: {
    padding: spacing.sm,
  },
  comparisonContainer: {
    margin: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  imageContainer: {
    flex: 1,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.danger + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderTopLeftRadius: borderRadius.sm,
    borderTopRightRadius: borderRadius.sm,
  },
  labelAfter: {
    backgroundColor: colors.success + '20',
  },
  label: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text,
    letterSpacing: 0.5,
  },
  image: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderBottomLeftRadius: borderRadius.sm,
    borderBottomRightRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLight,
  },
  nameContainer: {
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: 'center',
  },
  itemName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  socialButton: {
    backgroundColor: '#E4405F',
    flex: 2,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  helpText: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
