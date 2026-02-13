import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { SavedRecipe } from '@/services/cleaningAnalysis';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useAlert } from '@/template';

interface SavedRecipesProps {
  recipes: SavedRecipe[];
  onSelectRecipe: (recipe: SavedRecipe) => void;
  onDeleteRecipe: (id: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  isLoading: boolean;
}

export function SavedRecipes({ recipes, onSelectRecipe, onDeleteRecipe, onUpdateNotes, isLoading }: SavedRecipesProps) {
  const { showAlert } = useAlert();
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [notesText, setNotesText] = useState('');

  const handleDelete = (id: string, name: string) => {
    showAlert(
      'Delete Recipe?',
      `Remove "${name}" from your saved cleaning recipes?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteRecipe(id),
        },
      ]
    );
  };

  const startEditNotes = (recipe: SavedRecipe) => {
    setEditingNotes(recipe.id);
    setNotesText(recipe.notes || '');
  };

  const saveNotes = (id: string) => {
    onUpdateNotes(id, notesText);
    setEditingNotes(null);
    setNotesText('');
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="hourglass-empty" size={48} color={colors.textMuted} />
        <Text style={styles.emptyText}>Loading recipes...</Text>
      </View>
    );
  }

  if (recipes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="bookmark-border" size={80} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>No Saved Recipes</Text>
        <Text style={styles.emptySubtitle}>
          Scan items and save cleaning plans for quick access later
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={recipes}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => onSelectRecipe(item)}
          style={({ pressed }) => [styles.recipeCard, pressed && styles.recipeCardPressed]}
        >
          <Image source={{ uri: item.imageUri }} style={styles.recipeImage} contentFit="cover" transition={200} />
          
          <View style={styles.recipeContent}>
            <View style={styles.recipeHeader}>
              <View style={styles.recipeHeaderLeft}>
                <Text style={styles.recipeName}>{item.name}</Text>
                <Text style={styles.recipeCategory}>{item.recommendation.category}</Text>
              </View>
              
              <View style={styles.recipeActions}>
                <Pressable
                  onPress={() => startEditNotes(item)}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
                >
                  <MaterialIcons
                    name={item.notes ? 'edit-note' : 'note-add'}
                    size={24}
                    color={item.notes ? colors.primary : colors.textMuted}
                  />
                </Pressable>
                <Pressable
                  onPress={() => handleDelete(item.id, item.name)}
                  style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
                >
                  <MaterialIcons name="delete-outline" size={24} color={colors.danger} />
                </Pressable>
              </View>
            </View>

            {item.recommendation.materialAnalysis && (
              <View style={styles.metaRow}>
                <MaterialIcons name="science" size={14} color={colors.textMuted} />
                <Text style={styles.metaText}>{item.recommendation.materialAnalysis.primaryMaterial}</Text>
              </View>
            )}

            <View style={styles.metaRow}>
              <MaterialIcons name="schedule" size={14} color={colors.textMuted} />
              <Text style={styles.metaText}>Saved {formatDate(item.savedAt)}</Text>
              {item.lastUsed && (
                <Text style={styles.metaText}> • Used {formatDate(item.lastUsed)}</Text>
              )}
            </View>

            {editingNotes === item.id ? (
              <View style={styles.notesEditor}>
                <TextInput
                  style={styles.notesInput}
                  placeholder="Add personal notes..."
                  placeholderTextColor={colors.textMuted}
                  value={notesText}
                  onChangeText={setNotesText}
                  multiline
                  autoFocus
                />
                <View style={styles.notesActions}>
                  <Pressable
                    onPress={() => {
                      setEditingNotes(null);
                      setNotesText('');
                    }}
                    style={({ pressed }) => [styles.notesButton, pressed && styles.buttonPressed]}
                  >
                    <Text style={styles.notesButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => saveNotes(item.id)}
                    style={({ pressed }) => [styles.notesButtonPrimary, pressed && styles.buttonPressed]}
                  >
                    <Text style={styles.notesButtonTextPrimary}>Save</Text>
                  </Pressable>
                </View>
              </View>
            ) : item.notes ? (
              <View style={styles.notesDisplay}>
                <MaterialIcons name="note" size={16} color={colors.primary} />
                <Text style={styles.notesText} numberOfLines={2}>
                  {item.notes}
                </Text>
              </View>
            ) : null}

            <View style={styles.quickInfo}>
              <View style={[styles.badge, { backgroundColor: getDangerColor(item.recommendation.dangerLevel) + '20' }]}>
                <Text style={[styles.badgeText, { color: getDangerColor(item.recommendation.dangerLevel) }]}>
                  {item.recommendation.dangerLevel.toUpperCase()}
                </Text>
              </View>
              <View style={styles.badge}>
                <MaterialIcons name="attach-money" size={14} color={colors.success} />
                <Text style={[styles.badgeText, { color: colors.success }]}>
                  ${item.recommendation.estimatedCost.min}-{item.recommendation.estimatedCost.max}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
      )}
    />
  );
}

function getDangerColor(level: string) {
  switch (level) {
    case 'extreme': return colors.danger;
    case 'high': return colors.danger;
    case 'medium': return colors.warning;
    case 'low': return colors.success;
    default: return colors.textMuted;
  }
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.md,
    gap: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  recipeCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  recipeCardPressed: {
    opacity: 0.7,
  },
  recipeImage: {
    width: '100%',
    height: 180,
    backgroundColor: colors.surfaceLight,
  },
  recipeContent: {
    padding: spacing.md,
  },
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  recipeHeaderLeft: {
    flex: 1,
  },
  recipeName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  recipeCategory: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    textTransform: 'capitalize',
  },
  recipeActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  iconButton: {
    padding: spacing.xs,
  },
  iconButtonPressed: {
    opacity: 0.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  quickInfo: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  notesEditor: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
  },
  notesInput: {
    fontSize: typography.sizes.md,
    color: colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  notesActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  notesButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  notesButtonPrimary: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
  },
  notesButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  notesButtonTextPrimary: {
    fontSize: typography.sizes.sm,
    color: colors.background,
    fontWeight: typography.weights.semibold,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  notesDisplay: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.sm,
  },
  notesText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
