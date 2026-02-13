import { useState, useEffect, useCallback } from 'react';
import {
  ScanHistoryItem,
  HistoryFilters,
  getHistory,
  deleteHistoryItem,
  markAsCleaned,
  updateHistoryNotes,
  clearHistory,
  filterHistory,
  getHistoryStats,
} from '@/services/scanHistory';

export function useScanHistory() {
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<ScanHistoryItem[]>([]);
  const [filters, setFilters] = useState<HistoryFilters>({});
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getHistory();
      setHistory(data);
      setFilteredHistory(filterHistory(data, filters));
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    setFilteredHistory(filterHistory(history, filters));
  }, [history, filters]);

  const deleteItem = async (id: string) => {
    const success = await deleteHistoryItem(id);
    if (success) {
      await loadHistory();
    }
    return success;
  };

  const markCleaned = async (id: string) => {
    const success = await markAsCleaned(id);
    if (success) {
      await loadHistory();
    }
    return success;
  };

  const updateNotes = async (id: string, notes: string) => {
    const success = await updateHistoryNotes(id, notes);
    if (success) {
      await loadHistory();
    }
    return success;
  };

  const clearAll = async () => {
    const success = await clearHistory();
    if (success) {
      await loadHistory();
    }
    return success;
  };

  const applyFilters = (newFilters: HistoryFilters) => {
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
  };

  const stats = getHistoryStats(history);

  return {
    history: filteredHistory,
    allHistory: history,
    filters,
    isLoading,
    stats,
    loadHistory,
    deleteItem,
    markCleaned,
    updateNotes,
    clearAll,
    applyFilters,
    clearFilters,
  };
}
