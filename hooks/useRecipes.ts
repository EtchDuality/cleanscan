import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedRecipe } from '@/services/cleaningAnalysis';

const RECIPES_KEY = '@cleanscan_recipes';

export function useRecipes() {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECIPES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setRecipes(parsed);
      }
    } catch (error) {
      console.error('Failed to load recipes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveRecipe = async (recipe: SavedRecipe) => {
    try {
      const updated = [recipe, ...recipes];
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updated));
      setRecipes(updated);
      return true;
    } catch (error) {
      console.error('Failed to save recipe:', error);
      return false;
    }
  };

  const deleteRecipe = async (id: string) => {
    try {
      const updated = recipes.filter(r => r.id !== id);
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updated));
      setRecipes(updated);
      return true;
    } catch (error) {
      console.error('Failed to delete recipe:', error);
      return false;
    }
  };

  const updateRecipeNotes = async (id: string, notes: string) => {
    try {
      const updated = recipes.map(r =>
        r.id === id ? { ...r, notes } : r
      );
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updated));
      setRecipes(updated);
      return true;
    } catch (error) {
      console.error('Failed to update notes:', error);
      return false;
    }
  };

  const markRecipeUsed = async (id: string) => {
    try {
      const updated = recipes.map(r =>
        r.id === id ? { ...r, lastUsed: Date.now() } : r
      );
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(updated));
      setRecipes(updated);
      return true;
    } catch (error) {
      console.error('Failed to mark recipe used:', error);
      return false;
    }
  };

  return {
    recipes,
    isLoading,
    saveRecipe,
    deleteRecipe,
    updateRecipeNotes,
    markRecipeUsed,
    reload: loadRecipes,
  };
}
