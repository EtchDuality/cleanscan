import { View, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRecipes } from '@/hooks/useRecipes';
import { HistoryRecipesContainer } from '@/components/feature/HistoryRecipesContainer';
import { ScanHistoryItem } from '@/services/scanHistory';
import { colors } from '@/constants/theme';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAlert } from '@/template';

const CURRENT_ANALYSIS_KEY = '@cleanscan_current_analysis';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { recipes, deleteRecipe, updateRecipeNotes, markRecipeUsed } = useRecipes();
  const { showAlert } = useAlert();
  const router = useRouter();

  const handleSelectRecipe = async (recipe: typeof recipes[0]) => {
    await markRecipeUsed(recipe.id);
    
    // Store the recipe data and navigate to scan tab
    await AsyncStorage.setItem(
      CURRENT_ANALYSIS_KEY,
      JSON.stringify({
        result: recipe.recommendation,
        imageUri: recipe.imageUri,
        fromRecipe: true,
      })
    );
    
    router.push('/(tabs)');
  };

  const handleDeleteRecipe = async (id: string) => {
    const success = await deleteRecipe(id);
    if (success) {
      showAlert('Deleted', 'Recipe removed from your collection');
    } else {
      showAlert('Error', 'Failed to delete recipe. Please try again.');
    }
  };

  const handleUpdateNotes = async (id: string, notes: string) => {
    const success = await updateRecipeNotes(id, notes);
    if (!success) {
      showAlert('Error', 'Failed to update notes. Please try again.');
    }
  };

  const handleSelectHistoryItem = async (item: ScanHistoryItem) => {
    // Store the history item data and navigate to scan tab
    await AsyncStorage.setItem(
      CURRENT_ANALYSIS_KEY,
      JSON.stringify({
        result: item.recommendation,
        imageUri: item.imageUri,
        fromRecipe: false,
      })
    );
    
    router.push('/(tabs)');
  };

  const handleDeleteHistoryItem = (id: string) => {
    // Deletion handled by ScanHistory component
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['top']}>
      <HistoryRecipesContainer
        recipes={recipes}
        onSelectRecipe={handleSelectRecipe}
        onDeleteRecipe={handleDeleteRecipe}
        onUpdateRecipeNotes={handleUpdateNotes}
        onSelectHistoryItem={handleSelectHistoryItem}
        onDeleteHistoryItem={handleDeleteHistoryItem}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
