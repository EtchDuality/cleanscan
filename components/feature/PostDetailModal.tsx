import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import {
  CommunityPost,
  CommunityComment,
  likePost,
  unlikePost,
  addComment,
  getPostComments,
} from '@/services/community';
import { LIFESTYLE_MODES } from '@/services/lifestyleModes';

interface PostDetailModalProps {
  post: CommunityPost;
  visible: boolean;
  onClose: () => void;
  onUpdate: (post: CommunityPost) => void;
}

export function PostDetailModal({ post, visible, onClose, onUpdate }: PostDetailModalProps) {
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const modeConfig = LIFESTYLE_MODES[post.mode];

  useEffect(() => {
    if (visible) {
      loadComments();
    }
  }, [visible, post.id]);

  const loadComments = async () => {
    setIsLoadingComments(true);
    const fetchedComments = await getPostComments(post.id);
    setComments(fetchedComments);
    setIsLoadingComments(false);
  };

  const handleLike = async () => {
    if (isLiking) return;

    setIsLiking(true);
    const isLiked = post.isLikedByUser;
    const updatedPost = {
      ...post,
      isLikedByUser: !isLiked,
      likesCount: isLiked ? post.likesCount - 1 : post.likesCount + 1,
    };
    onUpdate(updatedPost);

    const success = isLiked ? await unlikePost(post.id) : await likePost(post.id);
    if (!success) {
      onUpdate(post);
    }
    setIsLiking(false);
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || isAddingComment) return;

    setIsAddingComment(true);
    const newComment = await addComment(post.id, commentText.trim());
    
    if (newComment) {
      setComments([...comments, newComment]);
      setCommentText('');
      onUpdate({
        ...post,
        commentsCount: post.commentsCount + 1,
      });
    }
    
    setIsAddingComment(false);
  };

  const formatTimeAgo = (dateString: string) => {
    const now = Date.now();
    const created = new Date(dateString).getTime();
    const diff = now - created;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Post Details</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* User Info */}
          <View style={styles.userSection}>
            <View style={[styles.avatar, { backgroundColor: modeConfig.primaryColor + '20' }]}>
              <MaterialIcons name="person" size={24} color={modeConfig.primaryColor} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.username}>{post.username || 'Anonymous'}</Text>
              <View style={styles.metaRow}>
                <View style={[styles.modeBadge, { backgroundColor: modeConfig.primaryColor + '20' }]}>
                  <MaterialIcons name={modeConfig.icon as any} size={12} color={modeConfig.primaryColor} />
                  <Text style={[styles.modeText, { color: modeConfig.primaryColor }]}>
                    {modeConfig.name}
                  </Text>
                </View>
                <Text style={styles.timestamp}>• {formatTimeAgo(post.createdAt)}</Text>
              </View>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>{post.title}</Text>

          {/* Images */}
          <View style={styles.imagesContainer}>
            <View style={styles.imageWrapper}>
              <Image
                source={{ uri: post.beforeImageUrl }}
                style={styles.image}
                contentFit="cover"
                transition={200}
              />
              <View style={styles.imageLabel}>
                <Text style={styles.imageLabelText}>BEFORE</Text>
              </View>
            </View>

            {post.afterImageUrl && (
              <View style={styles.imageWrapper}>
                <Image
                  source={{ uri: post.afterImageUrl }}
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                />
                <View style={[styles.imageLabel, styles.imageLabelAfter]}>
                  <Text style={styles.imageLabelText}>AFTER</Text>
                </View>
              </View>
            )}
          </View>

          {/* Stats */}
          {(post.costSaved || post.timeTaken || post.cleaningMethod) && (
            <View style={styles.statsContainer}>
              {post.costSaved && (
                <View style={styles.stat}>
                  <MaterialIcons name="savings" size={20} color={colors.success} />
                  <View>
                    <Text style={styles.statLabel}>Cost Saved</Text>
                    <Text style={styles.statValue}>${post.costSaved}</Text>
                  </View>
                </View>
              )}
              {post.timeTaken && (
                <View style={styles.stat}>
                  <MaterialIcons name="schedule" size={20} color={colors.info} />
                  <View>
                    <Text style={styles.statLabel}>Time Taken</Text>
                    <Text style={styles.statValue}>{post.timeTaken} min</Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {post.cleaningMethod && (
            <View style={styles.methodSection}>
              <Text style={styles.methodLabel}>Cleaning Method</Text>
              <Text style={styles.methodText}>{post.cleaningMethod}</Text>
            </View>
          )}

          {/* Description */}
          {post.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.description}>{post.description}</Text>
            </View>
          )}

          {/* Engagement Actions */}
          <View style={styles.engagementSection}>
            <Pressable
              onPress={handleLike}
              disabled={isLiking}
              style={({ pressed }) => [
                styles.engagementButton,
                post.isLikedByUser && { backgroundColor: colors.danger + '20' },
                pressed && styles.buttonPressed,
              ]}
            >
              <MaterialIcons
                name={post.isLikedByUser ? 'favorite' : 'favorite-border'}
                size={24}
                color={post.isLikedByUser ? colors.danger : colors.textMuted}
              />
              <Text style={[styles.engagementText, post.isLikedByUser && { color: colors.danger }]}>
                {post.likesCount}
              </Text>
            </Pressable>

            <View style={styles.engagementButton}>
              <MaterialIcons name="comment" size={24} color={colors.textMuted} />
              <Text style={styles.engagementText}>{post.commentsCount}</Text>
            </View>
          </View>

          {/* Comments Section */}
          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>
              Comments ({comments.length})
            </Text>

            {isLoadingComments ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={modeConfig.primaryColor} />
              </View>
            ) : comments.length === 0 ? (
              <View style={styles.noComments}>
                <MaterialIcons name="chat-bubble-outline" size={40} color={colors.textMuted} />
                <Text style={styles.noCommentsText}>No comments yet</Text>
                <Text style={styles.noCommentsSubtext}>Be the first to comment!</Text>
              </View>
            ) : (
              <View style={styles.commentsList}>
                {comments.map((comment) => (
                  <View key={comment.id} style={styles.commentItem}>
                    <View style={styles.commentAvatar}>
                      <MaterialIcons name="person" size={16} color={colors.textMuted} />
                    </View>
                    <View style={styles.commentContent}>
                      <View style={styles.commentHeader}>
                        <Text style={styles.commentUsername}>{comment.username || 'Anonymous'}</Text>
                        <Text style={styles.commentTime}>{formatTimeAgo(comment.createdAt)}</Text>
                      </View>
                      <Text style={styles.commentText}>{comment.content}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.bottomSpacer} />
        </ScrollView>

        {/* Comment Input */}
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Add a comment..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={500}
          />
          <Pressable
            onPress={handleAddComment}
            disabled={!commentText.trim() || isAddingComment}
            style={({ pressed }) => [
              styles.sendButton,
              { backgroundColor: modeConfig.primaryColor },
              (!commentText.trim() || isAddingComment) && styles.sendButtonDisabled,
              pressed && commentText.trim() && !isAddingComment && styles.buttonPressed,
            ]}
          >
            {isAddingComment ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <MaterialIcons name="send" size={20} color="#FFFFFF" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
  closeButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  userSection: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
  },
  modeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  timestamp: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    lineHeight: 32,
  },
  imagesContainer: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  imageWrapper: {
    position: 'relative',
    aspectRatio: 4 / 3,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageLabel: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: borderRadius.sm,
  },
  imageLabelAfter: {
    backgroundColor: 'rgba(34, 197, 94, 0.9)',
  },
  imageLabelText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    flex: 1,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs / 2,
  },
  statValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  methodSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  methodLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  methodText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text,
  },
  descriptionSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  description: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  engagementSection: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  engagementButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
  },
  engagementText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.textMuted,
  },
  commentsSection: {
    paddingHorizontal: spacing.lg,
  },
  commentsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  loadingContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  noComments: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  noCommentsText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginTop: spacing.md,
  },
  noCommentsSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  commentsList: {
    gap: spacing.md,
  },
  commentItem: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  commentUsername: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  commentTime: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  commentText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  commentInput: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.border,
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
