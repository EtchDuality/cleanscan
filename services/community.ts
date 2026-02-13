import { getSupabaseClient } from '@/template';
import { LifestyleMode } from './lifestyleModes';

export interface CommunityPost {
  id: string;
  userId: string;
  mode: LifestyleMode;
  title: string;
  description?: string;
  beforeImageUrl: string;
  afterImageUrl?: string;
  itemType: string;
  cleaningMethod?: string;
  costSaved?: number;
  timeTaken?: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isFeatured: boolean;
  isPublic: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  // Joined data
  username?: string;
  userEmail?: string;
  isLikedByUser?: boolean;
}

export interface CommunityComment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
  username?: string;
}

export interface CreatePostData {
  mode: LifestyleMode;
  title: string;
  description?: string;
  beforeImageUrl: string;
  afterImageUrl?: string;
  itemType: string;
  cleaningMethod?: string;
  costSaved?: number;
  timeTaken?: number;
}

const supabase = getSupabaseClient();

export async function getCommunityFeed(
  mode?: LifestyleMode,
  sortBy: 'recent' | 'popular' | 'featured' = 'recent'
): Promise<CommunityPost[]> {
  try {
    let query = supabase
      .from('community_posts')
      .select(`
        *,
        user_profiles!inner(username, email)
      `);

    if (mode) {
      query = query.eq('mode', mode);
    }

    // Sort
    switch (sortBy) {
      case 'popular':
        query = query.order('likes_count', { ascending: false });
        break;
      case 'featured':
        query = query.eq('is_featured', true).order('created_at', { ascending: false });
        break;
      case 'recent':
      default:
        query = query.order('created_at', { ascending: false });
    }

    query = query.limit(50);

    const { data, error } = await query;

    if (error) throw error;

    return (data || []).map((post: any) => ({
      id: post.id,
      userId: post.user_id,
      mode: post.mode,
      title: post.title,
      description: post.description,
      beforeImageUrl: post.before_image_url,
      afterImageUrl: post.after_image_url,
      itemType: post.item_type,
      cleaningMethod: post.cleaning_method,
      costSaved: post.cost_saved,
      timeTaken: post.time_taken,
      likesCount: post.likes_count,
      commentsCount: post.comments_count,
      sharesCount: post.shares_count,
      isFeatured: post.is_featured,
      isPublic: post.is_public ?? true,
      isFavorite: post.is_favorite ?? false,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
      username: post.user_profiles?.username,
      userEmail: post.user_profiles?.email,
    }));
  } catch (error) {
    console.error('Failed to fetch community feed:', error);
    return [];
  }
}

export async function createPost(data: CreatePostData): Promise<CommunityPost | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: post, error } = await supabase
      .from('community_posts')
      .insert({
        user_id: user.id,
        mode: data.mode,
        title: data.title,
        description: data.description,
        before_image_url: data.beforeImageUrl,
        after_image_url: data.afterImageUrl,
        item_type: data.itemType,
        cleaning_method: data.cleaningMethod,
        cost_saved: data.costSaved,
        time_taken: data.timeTaken,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: post.id,
      userId: post.user_id,
      mode: post.mode,
      title: post.title,
      description: post.description,
      beforeImageUrl: post.before_image_url,
      afterImageUrl: post.after_image_url,
      itemType: post.item_type,
      cleaningMethod: post.cleaning_method,
      costSaved: post.cost_saved,
      timeTaken: post.time_taken,
      likesCount: post.likes_count,
      commentsCount: post.comments_count,
      sharesCount: post.shares_count,
      isFeatured: post.is_featured,
      isPublic: post.is_public ?? true,
      isFavorite: post.is_favorite ?? false,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
    };
  } catch (error) {
    console.error('Failed to create post:', error);
    return null;
  }
}

export async function likePost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error: likeError } = await supabase
      .from('community_likes')
      .insert({
        post_id: postId,
        user_id: user.id,
      });

    if (likeError) throw likeError;

    // Increment likes count
    const { error: updateError } = await supabase.rpc('increment', {
      table_name: 'community_posts',
      row_id: postId,
      column_name: 'likes_count',
    });

    return !updateError;
  } catch (error) {
    console.error('Failed to like post:', error);
    return false;
  }
}

export async function unlikePost(postId: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error: unlikeError } = await supabase
      .from('community_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', user.id);

    if (unlikeError) throw unlikeError;

    // Decrement likes count
    const { error: updateError } = await supabase.rpc('decrement', {
      table_name: 'community_posts',
      row_id: postId,
      column_name: 'likes_count',
    });

    return !updateError;
  } catch (error) {
    console.error('Failed to unlike post:', error);
    return false;
  }
}

export async function addComment(postId: string, content: string): Promise<CommunityComment | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: comment, error } = await supabase
      .from('community_comments')
      .insert({
        post_id: postId,
        user_id: user.id,
        content,
      })
      .select()
      .single();

    if (error) throw error;

    // Increment comments count
    await supabase.rpc('increment', {
      table_name: 'community_posts',
      row_id: postId,
      column_name: 'comments_count',
    });

    return {
      id: comment.id,
      postId: comment.post_id,
      userId: comment.user_id,
      content: comment.content,
      createdAt: comment.created_at,
    };
  } catch (error) {
    console.error('Failed to add comment:', error);
    return null;
  }
}

export async function getPostComments(postId: string): Promise<CommunityComment[]> {
  try {
    const { data, error } = await supabase
      .from('community_comments')
      .select(`
        *,
        user_profiles!inner(username)
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return (data || []).map((comment: any) => ({
      id: comment.id,
      postId: comment.post_id,
      userId: comment.user_id,
      content: comment.content,
      createdAt: comment.created_at,
      username: comment.user_profiles?.username,
    }));
  } catch (error) {
    console.error('Failed to fetch comments:', error);
    return [];
  }
}

export async function deletePost(postId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('community_posts')
      .delete()
      .eq('id', postId);

    return !error;
  } catch (error) {
    console.error('Failed to delete post:', error);
    return false;
  }
}

export async function getUserPosts(): Promise<CommunityPost[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('community_posts')
      .select(`
        *,
        user_profiles!inner(username, email)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((post: any) => ({
      id: post.id,
      userId: post.user_id,
      mode: post.mode,
      title: post.title,
      description: post.description,
      beforeImageUrl: post.before_image_url,
      afterImageUrl: post.after_image_url,
      itemType: post.item_type,
      cleaningMethod: post.cleaning_method,
      costSaved: post.cost_saved,
      timeTaken: post.time_taken,
      likesCount: post.likes_count,
      commentsCount: post.comments_count,
      sharesCount: post.shares_count,
      isFeatured: post.is_featured,
      isPublic: post.is_public ?? true,
      isFavorite: post.is_favorite ?? false,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
      username: post.user_profiles?.username,
      userEmail: post.user_profiles?.email,
    }));
  } catch (error) {
    console.error('Failed to fetch user posts:', error);
    return [];
  }
}

export async function updatePost(
  postId: string,
  updates: Partial<CreatePostData>
): Promise<boolean> {
  try {
    const updateData: any = {};
    if (updates.title) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.itemType) updateData.item_type = updates.itemType;
    if (updates.cleaningMethod !== undefined) updateData.cleaning_method = updates.cleaningMethod;
    if (updates.costSaved !== undefined) updateData.cost_saved = updates.costSaved;
    if (updates.timeTaken !== undefined) updateData.time_taken = updates.timeTaken;

    const { error } = await supabase
      .from('community_posts')
      .update(updateData)
      .eq('id', postId);

    return !error;
  } catch (error) {
    console.error('Failed to update post:', error);
    return false;
  }
}

export async function togglePostVisibility(postId: string, isPublic: boolean): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('community_posts')
      .update({ is_public: isPublic })
      .eq('id', postId);

    return !error;
  } catch (error) {
    console.error('Failed to toggle post visibility:', error);
    return false;
  }
}

export async function togglePostFavorite(postId: string, isFavorite: boolean): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('community_posts')
      .update({ is_favorite: isFavorite })
      .eq('id', postId);

    return !error;
  } catch (error) {
    console.error('Failed to toggle post favorite:', error);
    return false;
  }
}

export interface UserPostStats {
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  favoritesCount: number;
}

export async function getUserPostStats(): Promise<UserPostStats> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return {
        totalPosts: 0,
        totalLikes: 0,
        totalComments: 0,
        totalShares: 0,
        favoritesCount: 0,
      };
    }

    const { data, error } = await supabase
      .from('community_posts')
      .select('likes_count, comments_count, shares_count, is_favorite')
      .eq('user_id', user.id);

    if (error) throw error;

    const stats = (data || []).reduce(
      (acc, post) => ({
        totalPosts: acc.totalPosts + 1,
        totalLikes: acc.totalLikes + (post.likes_count || 0),
        totalComments: acc.totalComments + (post.comments_count || 0),
        totalShares: acc.totalShares + (post.shares_count || 0),
        favoritesCount: acc.favoritesCount + (post.is_favorite ? 1 : 0),
      }),
      {
        totalPosts: 0,
        totalLikes: 0,
        totalComments: 0,
        totalShares: 0,
        favoritesCount: 0,
      }
    );

    return stats;
  } catch (error) {
    console.error('Failed to fetch user post stats:', error);
    return {
      totalPosts: 0,
      totalLikes: 0,
      totalComments: 0,
      totalShares: 0,
      favoritesCount: 0,
    };
  }
}
