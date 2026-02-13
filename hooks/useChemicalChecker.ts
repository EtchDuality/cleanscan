import { useState } from 'react';
import { 
  checkCompatibility, 
  searchChemicals, 
  getChemicalById,
  Chemical,
  CompatibilityResult 
} from '@/services/chemicalSafety';

export function useChemicalChecker() {
  const [selectedChemicals, setSelectedChemicals] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [compatibilityResult, setCompatibilityResult] = useState<CompatibilityResult | null>(null);

  const addChemical = (chemicalId: string) => {
    const newSelection = [...selectedChemicals, chemicalId];
    setSelectedChemicals(newSelection);
    const result = checkCompatibility(newSelection);
    setCompatibilityResult(result);
  };

  const removeChemical = (chemicalId: string) => {
    const newSelection = selectedChemicals.filter(id => id !== chemicalId);
    setSelectedChemicals(newSelection);
    const result = checkCompatibility(newSelection);
    setCompatibilityResult(result);
  };

  const clearAll = () => {
    setSelectedChemicals([]);
    setCompatibilityResult(null);
  };

  const getSearchResults = (): Chemical[] => {
    return searchChemicals(searchQuery);
  };

  const getSelectedChemicalDetails = () => {
    return selectedChemicals
      .map(id => getChemicalById(id))
      .filter((chem): chem is Chemical => chem !== undefined);
  };

  const checkCurrentCompatibility = () => {
    const result = checkCompatibility(selectedChemicals);
    setCompatibilityResult(result);
    return result;
  };

  return {
    selectedChemicals,
    searchQuery,
    setSearchQuery,
    compatibilityResult,
    addChemical,
    removeChemical,
    clearAll,
    getSearchResults,
    getSelectedChemicalDetails,
    checkCurrentCompatibility,
  };
}
