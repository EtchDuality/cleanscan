import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Modal,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useProductRegistry } from '@/hooks/useProductRegistry';
import { useLifestyleMode } from '@/hooks/useLifestyleMode';
import { RegisteredProduct, calculateLifecycleValue } from '@/services/productRegistry';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

export default function GarageScreen() {
  const insets = useSafeAreaInsets();
  const { products, stats, isLoading, deleteProduct } = useProductRegistry();
  const { getModeConfig } = useLifestyleMode();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<RegisteredProduct | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const modeConfig = getModeConfig();

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.brand?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    await deleteProduct(id);
    setSelectedProduct(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View>
          <Text style={styles.title}>My Garage</Text>
          <Text style={styles.subtitle}>
            {products.length} {products.length === 1 ? 'item' : 'items'} registered
          </Text>
        </View>

        <Pressable
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          style={styles.viewModeButton}
        >
          <MaterialIcons
            name={viewMode === 'grid' ? 'view-list' : 'view-module'}
            size={24}
            color={colors.text}
          />
        </Pressable>
      </View>

      {/* Stats Overview */}
      {stats && (
        <View style={styles.statsOverview}>
          <StatBox
            icon="inventory"
            value={stats.totalProducts}
            label="Total Items"
            color={modeConfig.primaryColor}
          />
          <StatBox
            icon="attach-money"
            value={`$${stats.totalValue.toLocaleString()}`}
            label="Total Value"
            color={colors.success}
          />
          <StatBox
            icon="savings"
            value={`$${stats.totalSaved.toLocaleString()}`}
            label="Saved"
            color={colors.info}
          />
        </View>
      )}

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search your garage..."
          placeholderTextColor={colors.textMuted}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <MaterialIcons name="clear" size={20} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Products */}
      <ScrollView style={styles.products} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="hourglass-empty" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Loading your garage...</Text>
          </View>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="garage" size={64} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No matches found' : 'Your garage is empty'}
            </Text>
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'Try a different search term'
                : 'Scan items and add them to your garage to track maintenance'}
            </Text>
          </View>
        ) : viewMode === 'grid' ? (
          <View style={styles.grid}>
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPress={() => setSelectedProduct(product)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.list}>
            {filteredProducts.map((product) => (
              <ProductListItem
                key={product.id}
                product={product}
                onPress={() => setSelectedProduct(product)}
              />
            ))}
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedProduct(null)}
        >
          <ProductDetailModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onDelete={handleDelete}
          />
        </Modal>
      )}
    </SafeAreaView>
  );
}

function StatBox({ icon, value, label, color }: any) {
  return (
    <View style={[styles.statBox, { backgroundColor: color + '15' }]}>
      <MaterialIcons name={icon} size={24} color={color} />
      <Text style={[styles.statBoxValue, { color }]}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Text>
      <Text style={styles.statBoxLabel}>{label}</Text>
    </View>
  );
}

function ProductCard({ product, onPress }: any) {
  const lifecycle = calculateLifecycleValue(product);
  const statusColor =
    lifecycle.maintenanceVsReplace === 'replace' ? colors.danger :
    lifecycle.maintenanceVsReplace === 'near-threshold' ? colors.warning :
    colors.success;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.productCard,
        pressed && styles.productCardPressed,
      ]}
    >
      <Image
        source={{ uri: product.imageUri }}
        style={styles.productImage}
        contentFit="cover"
      />

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.productCategory}>{product.category}</Text>

        <View style={[styles.statusIndicator, { backgroundColor: statusColor + '20' }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {Math.round(lifecycle.percentLifeRemaining)}% life
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function ProductListItem({ product, onPress }: any) {
  const lifecycle = calculateLifecycleValue(product);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.listItem,
        pressed && styles.listItemPressed,
      ]}
    >
      <Image
        source={{ uri: product.imageUri }}
        style={styles.listImage}
        contentFit="cover"
      />

      <View style={styles.listInfo}>
        <Text style={styles.listName} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.listCategory}>{product.category}</Text>
        <Text style={styles.listStats}>
          Maintained {product.maintenanceCount}x • ${product.totalMaintenanceCost} spent
        </Text>
      </View>

      <View style={styles.listRight}>
        <Text style={styles.listLifePercent}>{Math.round(lifecycle.percentLifeRemaining)}%</Text>
        <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
      </View>
    </Pressable>
  );
}

function ProductDetailModal({ product, onClose, onDelete }: any) {
  const lifecycle = calculateLifecycleValue(product);
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.modalContainer} edges={['top', 'bottom']}>
      {/* Modal Header */}
      <View style={styles.modalHeader}>
        <Pressable onPress={onClose} style={styles.closeButton}>
          <MaterialIcons name="close" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.modalTitle}>Product Details</Text>
        <Pressable onPress={() => onDelete(product.id)} style={styles.deleteButton}>
          <MaterialIcons name="delete" size={24} color={colors.danger} />
        </Pressable>
      </View>

      <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
        {/* Product Image */}
        <Image
          source={{ uri: product.imageUri }}
          style={styles.modalImage}
          contentFit="cover"
        />

        {/* Basic Info */}
        <View style={styles.modalSection}>
          <Text style={styles.modalProductName}>{product.name}</Text>
          <Text style={styles.modalCategory}>{product.category}</Text>
          {product.brand && (
            <Text style={styles.modalBrand}>{product.brand} {product.model || ''}</Text>
          )}
        </View>

        {/* Lifecycle Progress */}
        <View style={styles.modalSection}>
          <Text style={styles.modalSectionTitle}>Product Lifecycle</Text>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={[colors.success, colors.warning, colors.danger]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressFill,
                { width: `${100 - lifecycle.percentLifeRemaining}%` },
              ]}
            />
          </View>
          <View style={styles.lifecycleStats}>
            <Text style={styles.lifecycleStat}>
              {lifecycle.currentAge} days old
            </Text>
            <Text style={styles.lifecycleStat}>
              {Math.round(lifecycle.percentLifeRemaining)}% life remaining
            </Text>
          </View>
        </View>

        {/* Financial Stats */}
        <View style={styles.modalSection}>
          <Text style={styles.modalSectionTitle}>Financial Overview</Text>
          <View style={styles.financialGrid}>
            <FinancialStat
              label="Purchase Price"
              value={product.purchasePrice ? `$${product.purchasePrice}` : 'N/A'}
            />
            <FinancialStat
              label="Total Maintenance"
              value={`$${product.totalMaintenanceCost}`}
            />
            <FinancialStat
              label="Replacement Cost"
              value={lifecycle.replacementCost ? `$${lifecycle.replacementCost}` : 'N/A'}
            />
            <FinancialStat
              label="Money Saved"
              value={`$${lifecycle.savingsFromMaintenance}`}
              highlight
            />
          </View>

          {lifecycle.maintenanceVsReplace === 'replace' && (
            <View style={styles.warningBox}>
              <MaterialIcons name="warning" size={20} color={colors.warning} />
              <Text style={styles.warningText}>
                Maintenance costs are approaching replacement value. Consider replacing this item.
              </Text>
            </View>
          )}
        </View>

        {/* Maintenance History */}
        <View style={styles.modalSection}>
          <Text style={styles.modalSectionTitle}>Maintenance History</Text>
          <View style={styles.maintenanceInfo}>
            <InfoRow
              icon="check-circle"
              label="Times Maintained"
              value={product.maintenanceCount.toString()}
            />
            {product.lastMaintenanceDate && (
              <InfoRow
                icon="event"
                label="Last Cleaned"
                value={formatDate(product.lastMaintenanceDate)}
              />
            )}
            {product.maintenanceSchedule?.nextDueDate && (
              <InfoRow
                icon="schedule"
                label="Next Maintenance"
                value={formatDate(product.maintenanceSchedule.nextDueDate)}
              />
            )}
          </View>
        </View>

        {product.customNotes && (
          <View style={styles.modalSection}>
            <Text style={styles.modalSectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{product.customNotes}</Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FinancialStat({ label, value, highlight }: any) {
  return (
    <View style={[styles.financialStat, highlight && styles.financialStatHighlight]}>
      <Text style={styles.financialValue}>{value}</Text>
      <Text style={styles.financialLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ icon, label, value }: any) {
  return (
    <View style={styles.infoRow}>
      <MaterialIcons name={icon} size={20} color={colors.textSecondary} />
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  viewModeButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsOverview: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  statBoxValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  statBoxLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceLight,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? spacing.md : spacing.xs,
    borderRadius: borderRadius.md,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  products: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    gap: spacing.md,
  },
  productCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  productCardPressed: {
    opacity: 0.7,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: colors.surfaceLight,
  },
  productInfo: {
    padding: spacing.md,
  },
  productName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  productCategory: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: borderRadius.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listItemPressed: {
    opacity: 0.7,
  },
  listImage: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLight,
  },
  listInfo: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  listName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  listCategory: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  listStats: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  listRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  listLifePercent: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.success,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginTop: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  bottomSpacer: {
    height: 40,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
    padding: spacing.sm,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  deleteButton: {
    padding: spacing.sm,
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    aspectRatio: 4 / 3,
    backgroundColor: colors.surfaceLight,
  },
  modalSection: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalProductName: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modalCategory: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
  },
  modalBrand: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  modalSectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  progressBar: {
    height: 12,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  lifecycleStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  lifecycleStat: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  financialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  financialStat: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.surfaceLight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  financialStatHighlight: {
    backgroundColor: colors.success + '15',
  },
  financialValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  financialLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  warningBox: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.warning + '15',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.warning,
    lineHeight: 20,
  },
  maintenanceInfo: {
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  infoValue: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text,
    textAlign: 'right',
  },
  notesText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
