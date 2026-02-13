import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
  Alert,
  Share,
  ActionSheetIOS,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import {
  CommunityPost,
  getUserPosts,
  getUserPostStats,
  UserPostStats,
  deletePost,
  togglePostVisibility,
  togglePostFavorite,
} from '@/services/community';
import { LIFESTYLE_MODES } from '@/services/lifestyleModes';
import {
  generateCommunityPostShareContent,
  SocialPlatform,
  PLATFORM_PRESETS,
} from '@/services/socialMediaPresets';
import { PostDetailModal } from './PostDetailModal';
import { useAlert } from '@/template';

interface MyPostsProps {
  onClose: () => void;
}

export function MyPosts({ onClose }: MyPostsProps) {
  const { showAlert } = useAlert();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [stats, setStats] = useState<UserPostStats>({
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    totalShares: 0,
    favoritesCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'public' | 'private'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    const [userPosts, userStats] = await Promise.all([
      getUserPosts(),
      getUserPostStats(),
    ]);
    setPosts(userPosts);
    setStats(userStats);
    setIsLoading(false);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const handleDelete = (post: CommunityPost) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await deletePost(post.id);
            if (success) {
              setPosts(posts.filter((p) => p.id !== post.id));
              setStats({
                ...stats,
                totalPosts: stats.totalPosts - 1,
                totalLikes: stats.totalLikes - post.likesCount,
                totalComments: stats.totalComments - post.commentsCount,
                totalShares: stats.totalShares - post.sharesCount,
                favoritesCount: post.isFavorite ? stats.favoritesCount - 1 : stats.favoritesCount,
              });
              showAlert('Success', 'Post deleted successfully');
            } else {
              showAlert('Error', 'Failed to delete post');
            }
          },
        },
      ]
    );
  };

  const handleToggleVisibility = async (post: CommunityPost) => {
    const newVisibility = !post.isPublic;
    const success = await togglePostVisibility(post.id, newVisibility);
    
    if (success) {
      const updatedPost = { ...post, isPublic: newVisibility };
      setPosts(posts.map((p) => (p.id === post.id ? updatedPost : p)));
      showAlert(
        'Visibility Updated',
        newVisibility ? 'Post is now visible to everyone' : 'Post is now private'
      );
    } else {
      showAlert('Error', 'Failed to update post visibility');
    }
  };

  const handleToggleFavorite = async (post: CommunityPost) => {
    const newFavorite = !post.isFavorite;
    const success = await togglePostFavorite(post.id, newFavorite);
    
    if (success) {
      const updatedPost = { ...post, isFavorite: newFavorite };
      setPosts(posts.map((p) => (p.id === post.id ? updatedPost : p)));
      setStats({
        ...stats,
        favoritesCount: newFavorite ? stats.favoritesCount + 1 : stats.favoritesCount - 1,
      });
    } else {
      showAlert('Error', 'Failed to update favorite status');
    }
  };

  const handleSharePost = (post: CommunityPost) => {
    const platforms: SocialPlatform[] = ['instagram', 'facebook', 'twitter', 'tiktok'];
    const platformNames = platforms.map(p => PLATFORM_PRESETS[p].name);
    
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', ...platformNames, 'More Options'],
          cancelButtonIndex: 0,
        },
        async (buttonIndex) => {
          if (buttonIndex === 0) return;
          
          if (buttonIndex === platformNames.length + 1) {
            // More Options - use native share sheet
            shareToNative(post);
          } else {
            // Specific platform
            const platform = platforms[buttonIndex - 1];
            shareToSpecificPlatform(post, platform);
          }
        }
      );
    } else {
      // Android - show custom alert with options
      Alert.alert(
        'Share Post',
        'Choose a platform or share link',
        [
          { text: 'Cancel', style: 'cancel' },
          ...platforms.map(platform => ({
            text: PLATFORM_PRESETS[platform].name,
            onPress: () => shareToSpecificPlatform(post, platform),
          })),
          {
            text: 'More Options',
            onPress: () => shareToNative(post),
          },
        ]
      );
    }
  };

  const shareToSpecificPlatform = async (post: CommunityPost, platform: SocialPlatform) => {
    try {
      const shareContent = generateCommunityPostShareContent(post, platform);
      const fullMessage = `${shareContent.message}\n\n${shareContent.hashtags}`;
      
      await Share.share(
        {
          message: fullMessage,
          url: shareContent.url,
          title: shareContent.title,
        },
        {
          subject: shareContent.title,
          dialogTitle: `Share to ${PLATFORM_PRESETS[platform].name}`,
        }
      );
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const shareToNative = async (post: CommunityPost) => {
    try {
      // Generate a generic share content
      const shareContent = generateCommunityPostShareContent(post, 'facebook');
      const message = `${shareContent.title}\n\n${post.description || ''}\n\nView the full transformation: ${shareContent.url}`;
      
      await Share.share(
        {
          message,
          url: shareContent.url,
          title: shareContent.title,
        },
        {
          subject: shareContent.title,
        }
      );
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  const filteredPosts = posts.filter((post) => {
    switch (filter) {
      case 'favorites':
        return post.isFavorite;
      case 'public':
        return post.isPublic;
      case 'private':
        return !post.isPublic;
      default:
        return true;
    }
  });

  const renderHeader = () => (
    <>
      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <StatCard
          icon="post-add"
          label="Posts"
          value={stats.totalPosts}
          color={colors.primary}
        />
        <StatCard
          icon="favorite"
          label="Likes"
          value={stats.totalLikes}
          color={colors.danger}
        />
        <StatCard
          icon="comment"
          label="Comments"
          value={stats.totalComments}
          color={colors.info}
        />
        <StatCard
          icon="star"
          label="Favorites"
          value={stats.favoritesCount}
          color={colors.warning}
        />
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FilterButton
          label="All"
          count={posts.length}
          isActive={filter === 'all'}
          onPress={() => setFilter('all')}
        />
        <FilterButton
          label="Favorites"
          count={posts.filter((p) => p.isFavorite).length}
          isActive={filter === 'favorites'}
          onPress={() => setFilter('favorites')}
        />
        <FilterButton
          label="Public"
          count={posts.filter((p) => p.isPublic).length}
          isActive={filter === 'public'}
          onPress={() => setFilter('public')}
        />
        <FilterButton
          label="Private"
          count={posts.filter((p) => !p.isPublic).length}
          isActive={filter === 'private'}
          onPress={() => setFilter('private')}
        />
      </View>
    </>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="inbox" size={80} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>No Posts Yet</Text>
      <Text style={styles.emptyText}>
        {filter === 'all'
          ? 'Start sharing your cleaning transformations with the community!'
          : `No ${filter} posts found`}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onClose} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>My Posts</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Posts List */}
      <FlatList
        data={filteredPosts}
        renderItem={({ item }) => (
          <MyPostCard
            post={item}
            onPress={() => setSelectedPost(item)}
            onDelete={() => handleDelete(item)}
            onToggleVisibility={() => handleToggleVisibility(item)}
            onToggleFavorite={() => handleToggleFavorite(item)}
            onShare={() => handleSharePost(item)}
          />
        )}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          filteredPosts.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* Post Detail Modal */}
      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          visible={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdate={(updatedPost) => {
            setPosts(posts.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
            setSelectedPost(updatedPost);
          }}
        />
      )}
    </View>
  );
}

interface StatCardProps {
  icon: string;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <MaterialIcons name={icon as any} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

interface FilterButtonProps {
  label: string;
  count: number;
  isActive: boolean;
  onPress: () => void;
}

function FilterButton({ label, count, isActive, onPress }: FilterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterButton,
        isActive && styles.filterButtonActive,
        pressed && styles.filterButtonPressed,
      ]}
    >
      <Text style={[styles.filterLabel, isActive && styles.filterLabelActive]}>
        {label}
      </Text>
      <View style={[styles.filterBadge, isActive && styles.filterBadgeActive]}>
        <Text style={[styles.filterCount, isActive && styles.filterCountActive]}>
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

interface MyPostCardProps {
  post: CommunityPost;
  onPress: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
  onToggleFavorite: () => void;
  onShare: () => void;
}

function MyPostCard({
  post,
  onPress,
  onDelete,
  onToggleVisibility,
  onToggleFavorite,
  onShare,
}: MyPostCardProps) {
  const [showActions, setShowActions] = useState(false);
  const modeConfig = LIFESTYLE_MODES[post.mode];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.postCard}>
      <Pressable onPress={onPress} style={styles.postMain}>
        {/* Image */}
        <Image
          source={{ uri: post.beforeImageUrl }}
          style={styles.postImage}
          contentFit="cover"
          transition={200}
        />

        {/* Content */}
        <View style={styles.postContent}>
          <View style={styles.postHeader}>
            <Text style={styles.postTitle} numberOfLines={2}>
              {post.title}
            </Text>
            <Pressable
              onPress={() => setShowActions(!showActions)}
              style={styles.moreButton}
            >
              <MaterialIcons name="more-vert" size={20} color={colors.textMuted} />
            </Pressable>
          </View>

          {/* Meta */}
          <View style={styles.postMeta}>
            <View style={[styles.modeBadge, { backgroundColor: modeConfig.primaryColor + '20' }]}>
              <MaterialIcons name={modeConfig.icon as any} size={12} color={modeConfig.primaryColor} />
              <Text style={[styles.modeText, { color: modeConfig.primaryColor }]}>
                {modeConfig.name}
              </Text>
            </View>
            <Text style={styles.postDate}>{formatDate(post.createdAt)}</Text>
          </View>

          {/* Stats */}
          <View style={styles.postStats}>
            <View style={styles.postStat}>
              <MaterialIcons name="favorite" size={16} color={colors.danger} />
              <Text style={styles.postStatText}>{post.likesCount}</Text>
            </View>
            <View style={styles.postStat}>
              <MaterialIcons name="comment" size={16} color={colors.info} />
              <Text style={styles.postStatText}>{post.commentsCount}</Text>
            </View>
            <View style={styles.postStat}>
              <MaterialIcons name="share" size={16} color={colors.textMuted} />
              <Text style={styles.postStatText}>{post.sharesCount}</Text>
            </View>
          </View>

          {/* Status Indicators */}
          <View style={styles.postIndicators}>
            {post.isFavorite && (
              <View style={styles.indicator}>
                <MaterialIcons name="star" size={14} color={colors.warning} />
              </View>
            )}
            {!post.isPublic && (
              <View style={styles.indicator}>
                <MaterialIcons name="lock" size={14} color={colors.textMuted} />
              </View>
            )}
          </View>
        </View>
      </Pressable>

      {/* Actions Menu */}
      {showActions && (
        <View style={styles.actionsMenu}>
          <ActionButton
            icon="share"
            label="Share Externally"
            onPress={() => {
              setShowActions(false);
              onShare();
            }}
            color={colors.primary}
          />
          <ActionButton
            icon={post.isFavorite ? 'star' : 'star-border'}
            label={post.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
            onPress={() => {
              onToggleFavorite();
              setShowActions(false);
            }}
            color={colors.warning}
          />
          <ActionButton
            icon={post.isPublic ? 'visibility-off' : 'visibility'}
            label={post.isPublic ? 'Make Private' : 'Make Public'}
            onPress={() => {
              onToggleVisibility();
              setShowActions(false);
            }}
            color={colors.info}
          />
          <ActionButton
            icon="delete"
            label="Delete Post"
            onPress={() => {
              setShowActions(false);
              onDelete();
            }}
            color={colors.danger}
          />
        </View>
      )}
    </View>
  );
}

interface ActionButtonProps {
  icon: string;
  label: string;
  onPress: () => void;
  color: string;
}

function ActionButton({ icon, label, onPress, color }: ActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        pressed && styles.actionButtonPressed,
      ]}
    >
      <MaterialIcons name={icon as any} size={20} color={color} />
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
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
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  placeholder: {
    width: 40,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xs / 2,
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterButtonActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  filterButtonPressed: {
    opacity: 0.7,
  },
  filterLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  filterLabelActive: {
    color: colors.primary,
  },
  filterBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  filterBadgeActive: {
    backgroundColor: colors.primary,
  },
  filterCount: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
  },
  filterCountActive: {
    color: '#FFFFFF',
  },
  postCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  postMain: {
    flexDirection: 'row',
  },
  postImage: {
    width: 100,
    height: 100,
  },
  postContent: {
    flex: 1,
    padding: spacing.md,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  postTitle: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    lineHeight: 20,
  },
  moreButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  modeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  postDate: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  postStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  postStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs / 2,
  },
  postStatText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  postIndicators: {
    flexDirection: 'row',
    gap: spacing.xs,
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  indicator: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsMenu: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceLight,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionButtonPressed: {
    backgroundColor: colors.surface,
  },
  actionLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
});
