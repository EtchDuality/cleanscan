import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { CommunityPost, likePost, unlikePost } from '@/services/community';
import { LIFESTYLE_MODES } from '@/services/lifestyleModes';

interface CommunityPostCardProps {
  post: CommunityPost;
  onPress: () => void;
  onUpdate: (post: CommunityPost) => void;
}

export function CommunityPostCard({ post, onPress, onUpdate }: CommunityPostCardProps) {
  const [isLiking, setIsLiking] = useState(false);
  const modeConfig = LIFESTYLE_MODES[post.mode];

  const handleLike = async () => {
    if (isLiking) return;

    setIsLiking(true);
    const isLiked = post.isLikedByUser;

    // Optimistic update
    const updatedPost = {
      ...post,
      isLikedByUser: !isLiked,
      likesCount: isLiked ? post.likesCount - 1 : post.likesCount + 1,
    };
    onUpdate(updatedPost);

    // Actual API call
    const success = isLiked ? await unlikePost(post.id) : await likePost(post.id);
    
    if (!success) {
      // Revert on failure
      onUpdate(post);
    }

    setIsLiking(false);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const formatTimeAgo = (dateString: string) => {
    const now = Date.now();
    const created = new Date(dateString).getTime();
    const diff = now - created;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: modeConfig.primaryColor + '20' }]}>
            <MaterialIcons name="person" size={20} color={modeConfig.primaryColor} />
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.username}>{post.username || 'Anonymous'}</Text>
            <View style={styles.metaRow}>
              <View style={[styles.modeBadge, { backgroundColor: modeConfig.primaryColor + '20' }]}>
                <MaterialIcons name={modeConfig.icon as any} size={12} color={modeConfig.primaryColor} />
                <Text style={[styles.modeBadgeText, { color: modeConfig.primaryColor }]}>
                  {modeConfig.name}
                </Text>
              </View>
              <Text style={styles.timestamp}>• {formatTimeAgo(post.createdAt)}</Text>
            </View>
          </View>
        </View>
        {post.isFeatured && (
          <View style={styles.featuredBadge}>
            <MaterialIcons name="star" size={16} color={colors.warning} />
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={styles.title}>{post.title}</Text>

      {/* Before/After Images */}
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
          <>
            <MaterialIcons name="arrow-forward" size={24} color={colors.primary} />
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
          </>
        )}
      </View>

      {/* Stats */}
      {(post.costSaved || post.timeTaken || post.cleaningMethod) && (
        <View style={styles.statsContainer}>
          {post.costSaved && (
            <View style={styles.stat}>
              <MaterialIcons name="savings" size={16} color={colors.success} />
              <Text style={styles.statText}>Saved ${post.costSaved}</Text>
            </View>
          )}
          {post.timeTaken && (
            <View style={styles.stat}>
              <MaterialIcons name="schedule" size={16} color={colors.info} />
              <Text style={styles.statText}>{post.timeTaken} min</Text>
            </View>
          )}
          {post.cleaningMethod && (
            <View style={styles.stat}>
              <MaterialIcons name="auto-fix-high" size={16} color={colors.primary} />
              <Text style={styles.statText} numberOfLines={1}>{post.cleaningMethod}</Text>
            </View>
          )}
        </View>
      )}

      {/* Description */}
      {post.description && (
        <Text style={styles.description} numberOfLines={2}>
          {post.description}
        </Text>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable
          onPress={handleLike}
          disabled={isLiking}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
        >
          <MaterialIcons
            name={post.isLikedByUser ? 'favorite' : 'favorite-border'}
            size={20}
            color={post.isLikedByUser ? colors.danger : colors.textMuted}
          />
          <Text style={[styles.actionText, post.isLikedByUser && { color: colors.danger }]}>
            {formatNumber(post.likesCount)}
          </Text>
        </Pressable>

        <Pressable
          onPress={onPress}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
        >
          <MaterialIcons name="comment" size={20} color={colors.textMuted} />
          <Text style={styles.actionText}>{formatNumber(post.commentsCount)}</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
        >
          <MaterialIcons name="share" size={20} color={colors.textMuted} />
          <Text style={styles.actionText}>{formatNumber(post.sharesCount)}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.95,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  userInfo: {
    flexDirection: 'row',
    gap: spacing.md,
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDetails: {
    flex: 1,
  },
  username: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs / 2,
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
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  modeBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  timestamp: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  featuredBadge: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    lineHeight: 24,
  },
  imagesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  imageWrapper: {
    flex: 1,
    position: 'relative',
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageLabel: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: borderRadius.sm,
  },
  imageLabelAfter: {
    backgroundColor: 'rgba(34, 197, 94, 0.9)',
  },
  imageLabelText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  description: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.lg,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  actionButtonPressed: {
    opacity: 0.6,
  },
  actionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
  },
});
