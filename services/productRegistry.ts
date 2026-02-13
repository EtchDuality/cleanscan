import AsyncStorage from '@react-native-async-storage/async-storage';
import { CleaningRecommendation } from './cleaningAnalysis';

const PRODUCT_REGISTRY_KEY = '@cleanscan_product_registry';
const MAINTENANCE_SCHEDULES_KEY = '@cleanscan_maintenance_schedules';

export interface RegisteredProduct {
  id: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  purchaseDate?: number;
  purchasePrice?: number;
  estimatedLifespan?: number; // in years
  imageUri: string;
  recommendation: CleaningRecommendation;
  maintenanceSchedule?: MaintenanceSchedule;
  customNotes?: string;
  tags: string[];
  location?: string; // e.g., "Kitchen", "Bedroom 1", "Vehicle #3"
  addedAt: number;
  lastMaintenanceDate?: number;
  maintenanceCount: number;
  replacementCost?: number;
  totalMaintenanceCost: number;
}

export interface MaintenanceSchedule {
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly' | 'as-needed';
  intervalDays?: number;
  nextDueDate?: number;
  remindersEnabled: boolean;
  customInstructions?: string;
}

export interface ProductStats {
  totalProducts: number;
  totalValue: number;
  totalSaved: number; // vs. replacement
  maintenanceThisMonth: number;
  overdueItems: number;
  categoryBreakdown: Record<string, number>;
}

// Add product to registry
export async function registerProduct(product: Omit<RegisteredProduct, 'id' | 'addedAt' | 'maintenanceCount' | 'totalMaintenanceCost'>): Promise<RegisteredProduct> {
  try {
    const registry = await getProductRegistry();
    
    const newProduct: RegisteredProduct = {
      ...product,
      id: `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      addedAt: Date.now(),
      maintenanceCount: 0,
      totalMaintenanceCost: 0,
    };

    registry.push(newProduct);
    await AsyncStorage.setItem(PRODUCT_REGISTRY_KEY, JSON.stringify(registry));
    
    // Create default maintenance schedule
    if (product.maintenanceSchedule) {
      await updateMaintenanceSchedule(newProduct.id, product.maintenanceSchedule);
    }

    return newProduct;
  } catch (error) {
    console.error('Failed to register product:', error);
    throw error;
  }
}

// Get all registered products
export async function getProductRegistry(): Promise<RegisteredProduct[]> {
  try {
    const data = await AsyncStorage.getItem(PRODUCT_REGISTRY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get product registry:', error);
    return [];
  }
}

// Get single product
export async function getProduct(id: string): Promise<RegisteredProduct | null> {
  try {
    const registry = await getProductRegistry();
    return registry.find(p => p.id === id) || null;
  } catch (error) {
    console.error('Failed to get product:', error);
    return null;
  }
}

// Update product
export async function updateProduct(id: string, updates: Partial<RegisteredProduct>): Promise<boolean> {
  try {
    const registry = await getProductRegistry();
    const index = registry.findIndex(p => p.id === id);
    
    if (index === -1) return false;

    registry[index] = { ...registry[index], ...updates };
    await AsyncStorage.setItem(PRODUCT_REGISTRY_KEY, JSON.stringify(registry));
    return true;
  } catch (error) {
    console.error('Failed to update product:', error);
    return false;
  }
}

// Delete product
export async function deleteProduct(id: string): Promise<boolean> {
  try {
    const registry = await getProductRegistry();
    const filtered = registry.filter(p => p.id !== id);
    await AsyncStorage.setItem(PRODUCT_REGISTRY_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Failed to delete product:', error);
    return false;
  }
}

// Record maintenance
export async function recordMaintenance(productId: string, cost: number = 0): Promise<boolean> {
  try {
    const registry = await getProductRegistry();
    const index = registry.findIndex(p => p.id === productId);
    
    if (index === -1) return false;

    const product = registry[index];
    product.lastMaintenanceDate = Date.now();
    product.maintenanceCount += 1;
    product.totalMaintenanceCost += cost;

    // Update next due date if schedule exists
    if (product.maintenanceSchedule?.intervalDays) {
      product.maintenanceSchedule.nextDueDate = Date.now() + (product.maintenanceSchedule.intervalDays * 24 * 60 * 60 * 1000);
    }

    registry[index] = product;
    await AsyncStorage.setItem(PRODUCT_REGISTRY_KEY, JSON.stringify(registry));
    return true;
  } catch (error) {
    console.error('Failed to record maintenance:', error);
    return false;
  }
}

// Update maintenance schedule
export async function updateMaintenanceSchedule(productId: string, schedule: MaintenanceSchedule): Promise<boolean> {
  try {
    const registry = await getProductRegistry();
    const index = registry.findIndex(p => p.id === productId);
    
    if (index === -1) return false;

    // Calculate interval days based on frequency
    const frequencyToDays: Record<string, number> = {
      daily: 1,
      weekly: 7,
      biweekly: 14,
      monthly: 30,
      quarterly: 90,
      yearly: 365,
    };

    const intervalDays = schedule.intervalDays || frequencyToDays[schedule.frequency] || 30;
    const nextDueDate = schedule.nextDueDate || (Date.now() + (intervalDays * 24 * 60 * 60 * 1000));

    registry[index].maintenanceSchedule = {
      ...schedule,
      intervalDays,
      nextDueDate,
    };

    await AsyncStorage.setItem(PRODUCT_REGISTRY_KEY, JSON.stringify(registry));
    return true;
  } catch (error) {
    console.error('Failed to update maintenance schedule:', error);
    return false;
  }
}

// Get overdue products
export async function getOverdueProducts(): Promise<RegisteredProduct[]> {
  try {
    const registry = await getProductRegistry();
    const now = Date.now();
    
    return registry.filter(product => {
      if (!product.maintenanceSchedule?.nextDueDate) return false;
      return product.maintenanceSchedule.nextDueDate < now;
    });
  } catch (error) {
    console.error('Failed to get overdue products:', error);
    return [];
  }
}

// Get upcoming maintenance (next 7 days)
export async function getUpcomingMaintenance(): Promise<RegisteredProduct[]> {
  try {
    const registry = await getProductRegistry();
    const now = Date.now();
    const sevenDaysFromNow = now + (7 * 24 * 60 * 60 * 1000);
    
    return registry.filter(product => {
      if (!product.maintenanceSchedule?.nextDueDate) return false;
      const dueDate = product.maintenanceSchedule.nextDueDate;
      return dueDate >= now && dueDate <= sevenDaysFromNow;
    });
  } catch (error) {
    console.error('Failed to get upcoming maintenance:', error);
    return [];
  }
}

// Calculate product lifecycle value
export function calculateLifecycleValue(product: RegisteredProduct): {
  currentAge: number; // in days
  percentLifeRemaining: number;
  totalMaintenanceCost: number;
  replacementCost: number;
  maintenanceVsReplace: 'maintain' | 'replace' | 'near-threshold';
  savingsFromMaintenance: number;
} {
  const now = Date.now();
  const purchaseDate = product.purchaseDate || product.addedAt;
  const currentAge = Math.floor((now - purchaseDate) / (1000 * 60 * 60 * 24));
  
  const estimatedLifespanDays = (product.estimatedLifespan || 5) * 365;
  const percentLifeRemaining = Math.max(0, Math.min(100, ((estimatedLifespanDays - currentAge) / estimatedLifespanDays) * 100));
  
  const replacementCost = product.replacementCost || product.purchasePrice || 0;
  const totalMaintenanceCost = product.totalMaintenanceCost;
  
  // Simple threshold: if maintenance cost > 70% of replacement, consider replacing
  const threshold = replacementCost * 0.7;
  const maintenanceVsReplace = 
    totalMaintenanceCost >= threshold ? 'replace' :
    totalMaintenanceCost >= threshold * 0.8 ? 'near-threshold' :
    'maintain';
  
  // Calculate savings (avoided replacements)
  const expectedReplacements = Math.floor(currentAge / estimatedLifespanDays);
  const savingsFromMaintenance = Math.max(0, (expectedReplacements * replacementCost) - totalMaintenanceCost);

  return {
    currentAge,
    percentLifeRemaining,
    totalMaintenanceCost,
    replacementCost,
    maintenanceVsReplace,
    savingsFromMaintenance,
  };
}

// Get product stats
export async function getProductStats(): Promise<ProductStats> {
  try {
    const registry = await getProductRegistry();
    const now = Date.now();
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();

    const totalProducts = registry.length;
    const totalValue = registry.reduce((sum, p) => sum + (p.purchasePrice || 0), 0);
    const totalSaved = registry.reduce((sum, p) => {
      const lifecycle = calculateLifecycleValue(p);
      return sum + lifecycle.savingsFromMaintenance;
    }, 0);

    const maintenanceThisMonth = registry.filter(
      p => p.lastMaintenanceDate && p.lastMaintenanceDate >= monthStart
    ).length;

    const overdueItems = (await getOverdueProducts()).length;

    const categoryBreakdown: Record<string, number> = {};
    registry.forEach(p => {
      categoryBreakdown[p.category] = (categoryBreakdown[p.category] || 0) + 1;
    });

    return {
      totalProducts,
      totalValue,
      totalSaved,
      maintenanceThisMonth,
      overdueItems,
      categoryBreakdown,
    };
  } catch (error) {
    console.error('Failed to get product stats:', error);
    return {
      totalProducts: 0,
      totalValue: 0,
      totalSaved: 0,
      maintenanceThisMonth: 0,
      overdueItems: 0,
      categoryBreakdown: {},
    };
  }
}

// Search products
export async function searchProducts(query: string, filters?: {
  category?: string;
  tags?: string[];
  location?: string;
}): Promise<RegisteredProduct[]> {
  try {
    const registry = await getProductRegistry();
    const lowerQuery = query.toLowerCase();

    return registry.filter(product => {
      // Text search
      const matchesQuery = !query || 
        product.name.toLowerCase().includes(lowerQuery) ||
        product.brand?.toLowerCase().includes(lowerQuery) ||
        product.model?.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery) ||
        product.tags.some(tag => tag.toLowerCase().includes(lowerQuery));

      // Filters
      const matchesCategory = !filters?.category || product.category === filters.category;
      const matchesTags = !filters?.tags || filters.tags.some(tag => product.tags.includes(tag));
      const matchesLocation = !filters?.location || product.location === filters.location;

      return matchesQuery && matchesCategory && matchesTags && matchesLocation;
    });
  } catch (error) {
    console.error('Failed to search products:', error);
    return [];
  }
}
