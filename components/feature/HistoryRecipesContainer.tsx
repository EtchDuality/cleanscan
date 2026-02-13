import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useState } from 'react';
import { MaterialIcons } from '@expo/vector-icons';
import { ScanHistory } from './ScanHistory';
import { SavedRecipes } from './SavedRecipes';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { ScanHistoryItem } from '@/services/scanHistory';
import { SavedRecipe } from '@/services/cleaningAnalysis';

interface HistoryRecipesContainerProps {
  recipes: SavedRecipe[];
  onSelectRecipe: (recipe: SavedRecipe) => void;
  onDeleteRecipe: (id: string) => void;
  onUpdateRecipeNotes: (id: string, notes: string) => void;
  onSelectHistoryItem: (item: ScanHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
}

export function HistoryRecipesContainer({
  recipes,
  onSelectRecipe,
  onDeleteRecipe,
  onUpdateRecipeNotes,
  onSelectHistoryItem,
  onDeleteHistoryItem,
}: HistoryRecipesContainerProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'recipes'>('history');

  return (
    <View style={styles.container}>
      {/* Tab Header */}
      <View style={styles.tabHeader}>
        <Pressable
          onPress={() => setActiveTab('history')}
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
        >
          <MaterialIcons
            name="history"
            size={20}
            color={activeTab === 'history' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'history' && styles.tabTextActive,
            ]}
          >
            Timeline
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('recipes')}
          style={[styles.tab, activeTab === 'recipes' && styles.tabActive]}
        >
          <MaterialIcons
            name="bookmark"
            size={20}
            color={activeTab === 'recipes' ? colors.primary : colors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'recipes' && styles.tabTextActive,
            ]}
          >
            Saved ({recipes.length})
          </Text>
        </Pressable>
      </View>

      {/* Tab Content */}
      {activeTab === 'history' ? (
        <ScanHistory
          onSelectItem={onSelectHistoryItem}
          onDeleteItem={onDeleteHistoryItem}
        />
      ) : (
        <SavedRecipes
          recipes={recipes}
          onSelectRecipe={onSelectRecipe}
          onDeleteRecipe={onDeleteRecipe}
          onUpdateNotes={onUpdateRecipeNotes}
          isLoading={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabHeader: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
});
