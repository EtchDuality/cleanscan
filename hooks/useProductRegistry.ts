import { useState, useEffect, useCallback } from 'react';
import {
  RegisteredProduct,
  MaintenanceSchedule,
  ProductStats,
  registerProduct as registerProductService,
  getProductRegistry,
  getProduct,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService,
  recordMaintenance as recordMaintenanceService,
  updateMaintenanceSchedule as updateScheduleService,
  getOverdueProducts,
  getUpcomingMaintenance,
  getProductStats,
  searchProducts as searchProductsService,
  calculateLifecycleValue,
} from '@/services/productRegistry';

export function useProductRegistry() {
  const [products, setProducts] = useState<RegisteredProduct[]>([]);
  const [stats, setStats] = useState<ProductStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getProductRegistry();
      setProducts(data);
      
      const statsData = await getProductStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const registerProduct = async (product: Parameters<typeof registerProductService>[0]) => {
    try {
      const newProduct = await registerProductService(product);
      await loadProducts(); // Reload to update stats
      return newProduct;
    } catch (error) {
      console.error('Failed to register product:', error);
      return null;
    }
  };

  const updateProduct = async (id: string, updates: Partial<RegisteredProduct>) => {
    try {
      const success = await updateProductService(id, updates);
      if (success) {
        await loadProducts();
      }
      return success;
    } catch (error) {
      console.error('Failed to update product:', error);
      return false;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const success = await deleteProductService(id);
      if (success) {
        await loadProducts();
      }
      return success;
    } catch (error) {
      console.error('Failed to delete product:', error);
      return false;
    }
  };

  const recordMaintenance = async (productId: string, cost: number = 0) => {
    try {
      const success = await recordMaintenanceService(productId, cost);
      if (success) {
        await loadProducts();
      }
      return success;
    } catch (error) {
      console.error('Failed to record maintenance:', error);
      return false;
    }
  };

  const updateMaintenanceSchedule = async (productId: string, schedule: MaintenanceSchedule) => {
    try {
      const success = await updateScheduleService(productId, schedule);
      if (success) {
        await loadProducts();
      }
      return success;
    } catch (error) {
      console.error('Failed to update schedule:', error);
      return false;
    }
  };

  const searchProducts = async (query: string, filters?: Parameters<typeof searchProductsService>[1]) => {
    try {
      return await searchProductsService(query, filters);
    } catch (error) {
      console.error('Failed to search products:', error);
      return [];
    }
  };

  const getOverdue = async () => {
    try {
      return await getOverdueProducts();
    } catch (error) {
      console.error('Failed to get overdue:', error);
      return [];
    }
  };

  const getUpcoming = async () => {
    try {
      return await getUpcomingMaintenance();
    } catch (error) {
      console.error('Failed to get upcoming:', error);
      return [];
    }
  };

  return {
    products,
    stats,
    isLoading,
    registerProduct,
    updateProduct,
    deleteProduct,
    recordMaintenance,
    updateMaintenanceSchedule,
    searchProducts,
    getOverdue,
    getUpcoming,
    calculateLifecycleValue,
    refresh: loadProducts,
  };
}
