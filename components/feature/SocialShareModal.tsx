import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Alert,
  Platform,
  Clipboard,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useRef } from 'react';
import { captureRef } from 'react-native-view-shot';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Sharing from 'expo-sharing';
import {
  SocialPlatform,
  PLATFORM_PRESETS,
  generateShareContent,
  ShareContent,
} from '@/services/socialMediaPresets';
import { CleaningRecommendation } from '@/services/cleaningAnalysis';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

interface SocialShareModalProps {
  visible: boolean;
  onClose: () => void;
  beforeImageUri: string;
  afterImageUri: string;
  itemName: string;
  recommendation: CleaningRecommendation;
}

export function SocialShareModal({
  visible,
  onClose,
  beforeImageUri,
  afterImageUri,
  itemName,
  recommendation,
}: SocialShareModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>('instagram');
  const [shareContent, setShareContent] = useState<ShareContent>(
    generateShareContent(itemName, recommendation, 'instagram')
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const viewRef = useRef<View>(null);

  const handlePlatformSelect = (platform: SocialPlatform) => {
    setSelectedPlatform(platform);
    setShareContent(generateShareContent(itemName, recommendation, platform));
  };

  const handleCopyCaption = () => {
    Clipboard.setString(shareContent.fullText);
    Alert.alert('Copied!', 'Caption and hashtags copied to clipboard');
  };

  const handleShare = async () => {
    try {
      setIsProcessing(true);

      if (!viewRef.current) {
        Alert.alert('Error', 'Failed to capture image');
        return;
      }

      // Capture the comparison view
      const uri = await captureRef(viewRef, {
        format: 'jpg',
        quality: 0.95,
      });

      // Resize image to platform specifications
      const preset = PLATFORM_PRESETS[selectedPlatform];
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [
          {
            resize: {
              width: preset.width,
              height: preset.height,
            },
          },
        ],
        {
          compress: 0.9,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // Copy caption to clipboard
      await Clipboard.setString(shareContent.fullText);

      // Share the image
      const shareAvailable = await Sharing.isAvailableAsync();
      if (shareAvailable) {
        await Sharing.shareAsync(manipulated.uri, {
          mimeType: 'image/jpeg',
          dialogTitle: `Share to ${preset.name}`,
        });
        
        Alert.alert(
          'Ready to Share!',
          `Image optimized for ${preset.name}\nCaption copied to clipboard - paste it when sharing!`
        );
      } else {
        Alert.alert('Sharing not available', 'Sharing is not supported on this device');
      }
    } catch (error) {
      console.error('Failed to share:', error);
      Alert.alert('Error', 'Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Share to Social Media</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Platform Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Platform</Text>
            <View style={styles.platformGrid}>
              {Object.values(PLATFORM_PRESETS).map((platform) => (
                <PlatformButton
                  key={platform.id}
                  platform={platform}
                  isSelected={selectedPlatform === platform.id}
                  onSelect={() => handlePlatformSelect(platform.id)}
                />
              ))}
            </View>
          </View>

          {/* Preview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preview</Text>
            <View
              style={[
                styles.previewContainer,
                {
                  aspectRatio: shareContent.platform.aspectRatio,
                  maxHeight: 400,
                },
              ]}
              ref={viewRef}
              collapsable={false}
            >
              <View style={styles.previewImages}>
                <View style={styles.previewImageContainer}>
                  <View style={styles.previewLabel}>
                    <Text style={styles.previewLabelText}>BEFORE</Text>
                  </View>
                  <Image
                    source={{ uri: beforeImageUri }}
                    style={styles.previewImage}
                    contentFit="cover"
                  />
                </View>
                <View style={styles.previewImageContainer}>
                  <View style={[styles.previewLabel, styles.previewLabelAfter]}>
                    <Text style={styles.previewLabelText}>AFTER</Text>
                  </View>
                  <Image
                    source={{ uri: afterImageUri }}
                    style={styles.previewImage}
                    contentFit="cover"
                  />
                </View>
              </View>
              
              <View style={styles.previewFooter}>
                <Text style={styles.previewItemName} numberOfLines={1}>
                  {itemName}
                </Text>
                <Text style={styles.previewBrand}>CleanScan</Text>
              </View>
            </View>

            <Text style={styles.dimensionsText}>
              {shareContent.platform.width} × {shareContent.platform.height}px •{' '}
              {shareContent.platform.description}
            </Text>
          </View>

          {/* Caption & Hashtags */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Caption & Hashtags</Text>
              <Pressable onPress={handleCopyCaption} style={styles.copyButton}>
                <MaterialIcons name="content-copy" size={18} color={colors.primary} />
                <Text style={styles.copyButtonText}>Copy</Text>
              </Pressable>
            </View>

            <View style={styles.captionBox}>
              <Text style={styles.captionText}>{shareContent.caption}</Text>
              <View style={styles.divider} />
              <Text style={styles.hashtagText}>{shareContent.hashtags}</Text>
            </View>

            <Text style={styles.helpText}>
              Tap "Copy" to copy caption and hashtags. They'll be ready to paste when you
              share!
            </Text>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.footer}>
          <Pressable
            onPress={handleShare}
            disabled={isProcessing}
            style={({ pressed }) => [
              styles.shareButton,
              { backgroundColor: shareContent.platform.color },
              pressed && styles.shareButtonPressed,
              isProcessing && styles.shareButtonDisabled,
            ]}
          >
            {isProcessing ? (
              <Text style={styles.shareButtonText}>Processing...</Text>
            ) : (
              <>
                <MaterialIcons name="share" size={24} color="#FFFFFF" />
                <Text style={styles.shareButtonText}>
                  Share to {shareContent.platform.name}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

interface PlatformButtonProps {
  platform: typeof PLATFORM_PRESETS[SocialPlatform];
  isSelected: boolean;
  onSelect: () => void;
}

function PlatformButton({ platform, isSelected, onSelect }: PlatformButtonProps) {
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.platformButton,
        isSelected && styles.platformButtonSelected,
        isSelected && { borderColor: platform.color },
        pressed && styles.platformButtonPressed,
      ]}
    >
      <MaterialIcons
        name={platform.icon as any}
        size={32}
        color={isSelected ? platform.color : colors.textMuted}
      />
      <Text
        style={[
          styles.platformName,
          isSelected && { color: platform.color, fontWeight: '600' },
        ]}
      >
        {platform.name}
      </Text>
      {isSelected && (
        <View style={[styles.checkmark, { backgroundColor: platform.color }]}>
          <MaterialIcons name="check" size={16} color="#FFFFFF" />
        </View>
      )}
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
  content: {
    flex: 1,
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  platformButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    position: 'relative',
  },
  platformButtonSelected: {
    backgroundColor: colors.surfaceLight,
  },
  platformButtonPressed: {
    opacity: 0.7,
  },
  platformName: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  checkmark: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
  },
  previewImages: {
    flex: 1,
    flexDirection: 'row',
    gap: 2,
  },
  previewImageContainer: {
    flex: 1,
  },
  previewLabel: {
    backgroundColor: colors.danger + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  previewLabelAfter: {
    backgroundColor: colors.success + '20',
  },
  previewLabelText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text,
    letterSpacing: 0.5,
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  previewFooter: {
    backgroundColor: colors.surfaceLight,
    padding: spacing.md,
    alignItems: 'center',
  },
  previewItemName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  previewBrand: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  dimensionsText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary + '15',
    borderRadius: borderRadius.sm,
  },
  copyButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  captionBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  captionText: {
    fontSize: typography.sizes.md,
    color: colors.text,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  hashtagText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    lineHeight: 20,
  },
  helpText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 16,
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  shareButtonPressed: {
    opacity: 0.8,
  },
  shareButtonDisabled: {
    opacity: 0.6,
  },
  shareButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  bottomSpacer: {
    height: 20,
  },
});
