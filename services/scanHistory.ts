import AsyncStorage from '@react-native-async-storage/async-storage';
import { CleaningRecommendation } from './cleaningAnalysis';

const HISTORY_KEY = '@cleanscan_scan_history';

export interface ScanHistoryItem {
  id: string;
  imageUri: string;
  afterImageUri?: string;
  recommendation: CleaningRecommendation;
  scannedAt: number;
  lastCleanedAt?: number;
  cleaningCount: number;
  notes?: string;
}

export interface HistoryFilters {
  category?: CleaningRecommendation['category'];
  dangerLevel?: CleaningRecommendation['dangerLevel'];
  searchQuery?: string;
}

export async function saveToHistory(
  imageUri: string,
  recommendation: CleaningRecommendation
): Promise<boolean> {
  try {
    const history = await getHistory();
    
    const newItem: ScanHistoryItem = {
      id: Date.now().toString(),
      imageUri,
      recommendation,
      scannedAt: Date.now(),
      cleaningCount: 0,
    };

    const updated = [newItem, ...history];
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to save to history:', error);
    return false;
  }
}

export async function getHistory(): Promise<ScanHistoryItem[]> {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    if (!data) return [];
    
    const history = JSON.parse(data) as ScanHistoryItem[];
    // Sort by scannedAt descending (newest first)
    return history.sort((a, b) => b.scannedAt - a.scannedAt);
  } catch (error) {
    console.error('Failed to load history:', error);
    return [];
  }
}

export async function deleteHistoryItem(id: string): Promise<boolean> {
  try {
    const history = await getHistory();
    const updated = history.filter(item => item.id !== id);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to delete history item:', error);
    return false;
  }
}

export async function markAsCleaned(id: string): Promise<boolean> {
  try {
    const history = await getHistory();
    const updated = history.map(item =>
      item.id === id
        ? {
            ...item,
            lastCleanedAt: Date.now(),
            cleaningCount: item.cleaningCount + 1,
          }
        : item
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to mark as cleaned:', error);
    return false;
  }
}

export async function addAfterPhoto(id: string, afterImageUri: string): Promise<boolean> {
  try {
    const history = await getHistory();
    const updated = history.map(item =>
      item.id === id
        ? { ...item, afterImageUri }
        : item
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to add after photo:', error);
    return false;
  }
}

export async function updateHistoryNotes(id: string, notes: string): Promise<boolean> {
  try {
    const history = await getHistory();
    const updated = history.map(item =>
      item.id === id ? { ...item, notes } : item
    );
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('Failed to update notes:', error);
    return false;
  }
}

export async function clearHistory(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear history:', error);
    return false;
  }
}

export function filterHistory(
  history: ScanHistoryItem[],
  filters: HistoryFilters
): ScanHistoryItem[] {
  let filtered = [...history];

  if (filters.category) {
    filtered = filtered.filter(
      item => item.recommendation.category === filters.category
    );
  }

  if (filters.dangerLevel) {
    filtered = filtered.filter(
      item => item.recommendation.dangerLevel === filters.dangerLevel
    );
  }

  if (filters.searchQuery && filters.searchQuery.trim()) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(item =>
      item.recommendation.itemIdentified.toLowerCase().includes(query) ||
      item.recommendation.materialAnalysis.primaryMaterial.toLowerCase().includes(query) ||
      item.notes?.toLowerCase().includes(query)
    );
  }

  return filtered;
}

export function getHistoryStats(history: ScanHistoryItem[]) {
  const totalScans = history.length;
  const totalCleaned = history.filter(item => item.lastCleanedAt).length;
  const withAfterPhotos = history.filter(item => item.afterImageUri).length;
  const totalCost = history.reduce(
    (sum, item) => sum + item.recommendation.estimatedCost.min,
    0
  );
  
  const dangerDistribution = {
    low: history.filter(item => item.recommendation.dangerLevel === 'low').length,
    medium: history.filter(item => item.recommendation.dangerLevel === 'medium').length,
    high: history.filter(item => item.recommendation.dangerLevel === 'high').length,
    extreme: history.filter(item => item.recommendation.dangerLevel === 'extreme').length,
  };

  const categoryDistribution = history.reduce((acc, item) => {
    const cat = item.recommendation.category;
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalScans,
    totalCleaned,
    withAfterPhotos,
    totalCost,
    dangerDistribution,
    categoryDistribution,
  };
}
