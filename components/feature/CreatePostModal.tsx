import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { createPost, CommunityPost } from '@/services/community';
import { LifestyleMode, LIFESTYLE_MODES } from '@/services/lifestyleModes';
import { useCamera } from '@/hooks/useCamera';
import { getSupabaseClient } from '@/template';
import { useAlert } from '@/template';

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onPostCreated: (post: CommunityPost) => void;
  currentMode: LifestyleMode;
}

export function CreatePostModal({ visible, onClose, onPostCreated, currentMode }: CreatePostModalProps) {
  const { pickFromGallery } = useCamera();
  const { showAlert } = useAlert();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [itemType, setItemType] = useState('');
  const [cleaningMethod, setCleaningMethod] = useState('');
  const [costSaved, setCostSaved] = useState('');
  const [timeTaken, setTimeTaken] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const modeConfig = LIFESTYLE_MODES[currentMode];

  const handlePickBefore = async () => {
    const uri = await pickFromGallery();
    if (uri) setBeforeImage(uri);
  };

  const handlePickAfter = async () => {
    const uri = await pickFromGallery();
    if (uri) setAfterImage(uri);
  };

  const uploadImage = async (uri: string, filename: string): Promise<string | null> => {
    try {
      const supabase = getSupabaseClient();
      
      // Convert image to blob
      const response = await fetch(uri);
      const blob = await response.blob();
      
      const { data, error } = await supabase.storage
        .from('community-images')
        .upload(`${Date.now()}_${filename}`, blob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('community-images')
        .getPublicUrl(data.path);

      return urlData.publicUrl;
    } catch (error) {
      console.error('Failed to upload image:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !beforeImage || !itemType.trim()) {
      showAlert('Missing Information', 'Please provide title, before image, and item type');
      return;
    }

    setIsUploading(true);

    try {
      // Upload images
      const beforeUrl = await uploadImage(beforeImage, 'before.jpg');
      if (!beforeUrl) {
        showAlert('Upload Failed', 'Failed to upload before image');
        setIsUploading(false);
        return;
      }

      let afterUrl: string | undefined;
      if (afterImage) {
        afterUrl = await uploadImage(afterImage, 'after.jpg') || undefined;
      }

      // Create post
      const post = await createPost({
        mode: currentMode,
        title: title.trim(),
        description: description.trim() || undefined,
        beforeImageUrl: beforeUrl,
        afterImageUrl: afterUrl,
        itemType: itemType.trim(),
        cleaningMethod: cleaningMethod.trim() || undefined,
        costSaved: costSaved ? parseFloat(costSaved) : undefined,
        timeTaken: timeTaken ? parseInt(timeTaken, 10) : undefined,
      });

      if (post) {
        onPostCreated(post);
        resetForm();
      } else {
        showAlert('Failed', 'Could not create post. Please try again.');
      }
    } catch (error) {
      console.error('Failed to create post:', error);
      showAlert('Error', 'An error occurred while creating your post');
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setBeforeImage(null);
    setAfterImage(null);
    setItemType('');
    setCleaningMethod('');
    setCostSaved('');
    setTimeTaken('');
  };

  const handleClose = () => {
    if (!isUploading) {
      resetForm();
      onClose();
    }
  };

  const canSubmit = title.trim() && beforeImage && itemType.trim() && !isUploading;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleClose} disabled={isUploading}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.title}>Share Transformation</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Mode Indicator */}
          <View style={[styles.modeIndicator, { backgroundColor: modeConfig.primaryColor + '20' }]}>
            <MaterialIcons name={modeConfig.icon as any} size={20} color={modeConfig.primaryColor} />
            <Text style={[styles.modeText, { color: modeConfig.primaryColor }]}>
              Posting to {modeConfig.name} Community
            </Text>
          </View>

          {/* Images */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Before & After Photos *</Text>
            <View style={styles.imagesRow}>
              <ImagePicker
                label="Before"
                uri={beforeImage}
                onPick={handlePickBefore}
                required
              />
              <ImagePicker
                label="After"
                uri={afterImage}
                onPick={handlePickAfter}
              />
            </View>
          </View>

          {/* Title */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Title * <Text style={styles.hint}>(What did you clean?)</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Restaurant Kitchen Deep Clean"
              placeholderTextColor={colors.textMuted}
              maxLength={100}
            />
          </View>

          {/* Item Type */}
          <View style={styles.section}>
            <Text style={styles.label}>Item Type *</Text>
            <TextInput
              style={styles.input}
              value={itemType}
              onChangeText={setItemType}
              placeholder="e.g., Stainless Steel Grill"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Share your cleaning process, tips, or challenges..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
          </View>

          {/* Cleaning Method */}
          <View style={styles.section}>
            <Text style={styles.label}>Cleaning Method</Text>
            <TextInput
              style={styles.input}
              value={cleaningMethod}
              onChangeText={setCleaningMethod}
              placeholder="e.g., Degreaser + Steam Clean"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {/* Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Impact (Optional)</Text>
            <View style={styles.statsRow}>
              <View style={styles.statInput}>
                <MaterialIcons name="savings" size={20} color={colors.success} />
                <TextInput
                  style={styles.statField}
                  value={costSaved}
                  onChangeText={setCostSaved}
                  placeholder="Cost saved ($)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.statInput}>
                <MaterialIcons name="schedule" size={20} color={colors.info} />
                <TextInput
                  style={styles.statField}
                  value={timeTaken}
                  onChangeText={setTimeTaken}
                  placeholder="Time (min)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                />
              </View>
            </View>
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <Pressable
            onPress={handleSubmit}
            disabled={!canSubmit}
            style={({ pressed }) => [
              styles.submitButton,
              { backgroundColor: modeConfig.primaryColor },
              !canSubmit && styles.submitButtonDisabled,
              pressed && canSubmit && styles.buttonPressed,
            ]}
          >
            {isUploading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="send" size={20} color="#FFFFFF" />
                <Text style={styles.submitText}>Share with Community</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

interface ImagePickerProps {
  label: string;
  uri: string | null;
  onPick: () => void;
  required?: boolean;
}

function ImagePicker({ label, uri, onPick, required }: ImagePickerProps) {
  return (
    <View style={styles.imagePicker}>
      <Text style={styles.imageLabel}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>
      <Pressable
        onPress={onPick}
        style={({ pressed }) => [styles.imageBox, pressed && styles.imageBoxPressed]}
      >
        {uri ? (
          <Image source={{ uri }} style={styles.pickedImage} contentFit="cover" transition={200} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <MaterialIcons name="add-photo-alternate" size={32} color={colors.textMuted} />
            <Text style={styles.imagePlaceholderText}>Tap to select</Text>
          </View>
        )}
      </Pressable>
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
  placeholder: {
    width: 24,
  },
  content: {
    flex: 1,
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
  },
  modeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  hint: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  required: {
    color: colors.danger,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  textArea: {
    minHeight: 100,
  },
  imagesRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  imagePicker: {
    flex: 1,
  },
  imageLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  imageBox: {
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  imageBoxPressed: {
    opacity: 0.7,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  pickedImage: {
    width: '100%',
    height: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    paddingLeft: spacing.md,
  },
  statField: {
    flex: 1,
    padding: spacing.md,
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  bottomSpacer: {
    height: 40,
  },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  submitButtonDisabled: {
    backgroundColor: colors.border,
  },
  submitText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
