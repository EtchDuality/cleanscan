import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Pressable,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect, useCallback } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useLifestyleMode } from '@/hooks/useLifestyleMode';
import { getCommunityFeed, CommunityPost } from '@/services/community';
import { CommunityPostCard } from '@/components/feature/CommunityPostCard';
import { CreatePostModal } from '@/components/feature/CreatePostModal';
import { PostDetailModal } from '@/components/feature/PostDetailModal';
import { LIFESTYLE_MODES } from '@/services/lifestyleModes';
import { analytics } from '@/services/analytics';

type SortOption = 'recent' | 'popular' | 'featured';

export default function CommunityScreen() {
  const insets = useSafeAreaInsets();
  const { currentMode } = useLifestyleMode();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const modeConfig = LIFESTYLE_MODES[currentMode];

  useEffect(() => {
    analytics.trackScreen('Community', { mode: currentMode, sortBy });
    loadFeed();
  }, [currentMode, sortBy]);

  const loadFeed = async () => {
    try {
      setIsLoading(true);
      const feed = await getCommunityFeed(currentMode, sortBy);
      setPosts(feed);
      setHasMore(feed.length >= 50);
      setPage(1);
    } catch (error) {
      console.error('Failed to load community feed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadFeed();
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoading) return;
    
    // For now, we're using limit 50 in the service
    // In production, implement pagination with offset
    setHasMore(false);
  };

  const handlePostCreated = (newPost: CommunityPost) => {
    analytics.trackEvent('community_post_created', { mode: currentMode });
    setPosts([newPost, ...posts]);
    setShowCreateModal(false);
  };

  const handlePostUpdate = (updatedPost: CommunityPost) => {
    setPosts(posts.map(p => p.id === updatedPost.id ? updatedPost : p));
    if (selectedPost?.id === updatedPost.id) {
      setSelectedPost(updatedPost);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={styles.modeIndicator}>
          <MaterialIcons name={modeConfig.icon as any} size={24} color={modeConfig.primaryColor} />
          <Text style={styles.modeText}>{modeConfig.name} Community</Text>
        </View>
        <Pressable
          onPress={() => setShowCreateModal(true)}
          style={({ pressed }) => [
            styles.createButton,
            { backgroundColor: modeConfig.primaryColor },
            pressed && styles.buttonPressed,
          ]}
        >
          <MaterialIcons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      <Text style={styles.subtitle}>
        Share your cleaning transformations and learn from others in your industry
      </Text>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <SortButton
          label="Recent"
          isActive={sortBy === 'recent'}
          onPress={() => setSortBy('recent')}
          icon="schedule"
        />
        <SortButton
          label="Popular"
          isActive={sortBy === 'popular'}
          onPress={() => setSortBy('popular')}
          icon="local-fire-department"
        />
        <SortButton
          label="Featured"
          isActive={sortBy === 'featured'}
          onPress={() => setSortBy('featured')}
          icon="star"
        />
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="people-outline" size={80} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>No posts yet</Text>
      <Text style={styles.emptyText}>
        Be the first to share a cleaning transformation in the {modeConfig.name} community!
      </Text>
      <Pressable
        onPress={() => setShowCreateModal(true)}
        style={({ pressed }) => [
          styles.emptyButton,
          { backgroundColor: modeConfig.primaryColor },
          pressed && styles.buttonPressed,
        ]}
      >
        <MaterialIcons name="add-photo-alternate" size={20} color="#FFFFFF" />
        <Text style={styles.emptyButtonText}>Share Your First Post</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={posts}
        renderItem={({ item }) => (
          <CommunityPostCard
            post={item}
            onPress={() => setSelectedPost(item)}
            onUpdate={handlePostUpdate}
          />
        )}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={modeConfig.primaryColor}
            colors={[modeConfig.primaryColor]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={[
          styles.listContent,
          posts.length === 0 && styles.listContentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />

      <CreatePostModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={handlePostCreated}
        currentMode={currentMode}
      />

      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          visible={!!selectedPost}
          onClose={() => setSelectedPost(null)}
          onUpdate={handlePostUpdate}
        />
      )}
    </SafeAreaView>
  );
}

interface SortButtonProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  icon: string;
}

function SortButton({ label, isActive, onPress, icon }: SortButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.sortButton,
        isActive && styles.sortButtonActive,
        pressed && styles.buttonPressed,
      ]}
    >
      <MaterialIcons
        name={icon as any}
        size={18}
        color={isActive ? colors.primary : colors.textMuted}
      />
      <Text style={[styles.sortButtonText, isActive && styles.sortButtonTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  listContentEmpty: {
    flexGrow: 1,
  },
  header: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modeText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  createButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  sortContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sortButtonActive: {
    backgroundColor: colors.primary + '20',
    borderColor: colors.primary,
  },
  sortButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
  },
  sortButtonTextActive: {
    color: colors.primary,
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
    marginBottom: spacing.xl,
    maxWidth: 300,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  emptyButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
