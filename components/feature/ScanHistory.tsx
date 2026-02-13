import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  Modal,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useScanHistory } from '@/hooks/useScanHistory';
import { ScanHistoryItem, HistoryFilters } from '@/services/scanHistory';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { CleaningRecommendation } from '@/services/cleaningAnalysis';
import { BeforeAfterComparison } from './BeforeAfterComparison';
import { useAfterPhoto } from '@/hooks/useAfterPhoto';
import { useAlert } from '@/template';

interface ScanHistoryProps {
  onSelectItem: (item: ScanHistoryItem) => void;
  onDeleteItem: (id: string) => void;
}

export function ScanHistory({ onSelectItem, onDeleteItem }: ScanHistoryProps) {
  const {
    history,
    allHistory,
    filters,
    isLoading,
    stats,
    deleteItem,
    markCleaned,
    applyFilters,
    clearFilters,
  } = useScanHistory();

  const { addAfterPhoto, pickAfterPhoto, isAdding } = useAfterPhoto();
  const { showAlert } = useAlert();

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [selectedComparison, setSelectedComparison] = useState<ScanHistoryItem | null>(null);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    applyFilters({ ...filters, searchQuery: query });
  };

  const handleCategoryFilter = (category?: CleaningRecommendation['category']) => {
    applyFilters({ ...filters, category });
  };

  const handleDangerFilter = (dangerLevel?: CleaningRecommendation['dangerLevel']) => {
    applyFilters({ ...filters, dangerLevel });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    clearFilters();
  };

  const handleDelete = async (id: string) => {
    await deleteItem(id);
    onDeleteItem(id);
  };

  const handleMarkCleaned = async (id: string) => {
    await markCleaned(id);
  };

  const handleAddAfterPhoto = async (item: ScanHistoryItem) => {
    const uri = await addAfterPhoto(item.id);
    if (uri) {
      showAlert('Success!', 'After photo added. View it in the item details.');
    } else {
      showAlert('Error', 'Failed to add photo. Please try again.');
    }
  };

  const handleViewComparison = (item: ScanHistoryItem) => {
    if (item.afterImageUri) {
      setSelectedComparison(item);
    }
  };

  const activeFilterCount = 
    (filters.category ? 1 : 0) + 
    (filters.dangerLevel ? 1 : 0) + 
    (filters.searchQuery ? 1 : 0);

  return (
    <View style={styles.container}>
      {/* Header with Stats */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Scan History</Text>
          <Pressable
            onPress={() => setShowStats(!showStats)}
            style={styles.statsButton}
          >
            <MaterialIcons
              name={showStats ? 'expand-less' : 'bar-chart'}
              size={24}
              color={colors.primary}
            />
          </Pressable>
        </View>

        {showStats && (
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              <StatCard
                icon="camera-alt"
                value={stats.totalScans}
                label="Total Scans"
                color={colors.primary}
              />
              <StatCard
                icon="cleaning-services"
                value={stats.totalCleaned}
                label="Items Cleaned"
                color={colors.success}
              />
            </View>
            <View style={styles.statsRow}>
              <StatCard
                icon="attach-money"
                value={`$${stats.totalCost}`}
                label="Est. Savings"
                color={colors.warning}
              />
              <StatCard
                icon="trending-up"
                value={allHistory.length > 0 ? Math.round((stats.totalCleaned / allHistory.length) * 100) + '%' : '0%'}
                label="Completion"
                color={colors.info}
              />
            </View>
          </View>
        )}

        {/* Search */}
        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search items..."
            placeholderTextColor={colors.textMuted}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => handleSearch('')}>
              <MaterialIcons name="clear" size={20} color={colors.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Filter Bar */}
        <View style={styles.filterBar}>
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          >
            <MaterialIcons name="filter-list" size={18} color={colors.primary} />
            <Text style={styles.filterButtonText}>
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </Text>
          </Pressable>

          {activeFilterCount > 0 && (
            <Pressable onPress={handleClearFilters} style={styles.clearFiltersButton}>
              <Text style={styles.clearFiltersText}>Clear All</Text>
            </Pressable>
          )}
        </View>

        {/* Filter Options */}
        {showFilters && (
          <View style={styles.filterOptions}>
            <Text style={styles.filterSectionTitle}>Category</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChips}
            >
              <FilterChip
                label="All"
                isActive={!filters.category}
                onPress={() => handleCategoryFilter(undefined)}
              />
              <FilterChip
                label="Household"
                isActive={filters.category === 'household'}
                onPress={() => handleCategoryFilter('household')}
              />
              <FilterChip
                label="Vehicle"
                isActive={filters.category === 'vehicle'}
                onPress={() => handleCategoryFilter('vehicle')}
              />
              <FilterChip
                label="Outdoor"
                isActive={filters.category === 'outdoor'}
                onPress={() => handleCategoryFilter('outdoor')}
              />
              <FilterChip
                label="Appliance"
                isActive={filters.category === 'appliance'}
                onPress={() => handleCategoryFilter('appliance')}
              />
              <FilterChip
                label="Fabric"
                isActive={filters.category === 'fabric'}
                onPress={() => handleCategoryFilter('fabric')}
              />
              <FilterChip
                label="Electronics"
                isActive={filters.category === 'electronics'}
                onPress={() => handleCategoryFilter('electronics')}
              />
            </ScrollView>

            <Text style={styles.filterSectionTitle}>Danger Level</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterChips}
            >
              <FilterChip
                label="All"
                isActive={!filters.dangerLevel}
                onPress={() => handleDangerFilter(undefined)}
              />
              <FilterChip
                label="Low"
                isActive={filters.dangerLevel === 'low'}
                onPress={() => handleDangerFilter('low')}
                color={colors.success}
              />
              <FilterChip
                label="Medium"
                isActive={filters.dangerLevel === 'medium'}
                onPress={() => handleDangerFilter('medium')}
                color={colors.info}
              />
              <FilterChip
                label="High"
                isActive={filters.dangerLevel === 'high'}
                onPress={() => handleDangerFilter('high')}
                color={colors.warning}
              />
              <FilterChip
                label="Extreme"
                isActive={filters.dangerLevel === 'extreme'}
                onPress={() => handleDangerFilter('extreme')}
                color={colors.danger}
              />
            </ScrollView>
          </View>
        )}
      </View>

      {/* Timeline List */}
      <ScrollView style={styles.timeline} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="hourglass-empty" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Loading history...</Text>
          </View>
        ) : history.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons
              name={activeFilterCount > 0 ? 'filter-list-off' : 'history'}
              size={48}
              color={colors.textMuted}
            />
            <Text style={styles.emptyText}>
              {activeFilterCount > 0
                ? 'No items match your filters'
                : 'No scan history yet'}
            </Text>
            {activeFilterCount > 0 && (
              <Pressable onPress={handleClearFilters}>
                <Text style={styles.emptyAction}>Clear Filters</Text>
              </Pressable>
            )}
          </View>
        ) : (
          history.map((item, index) => (
            <TimelineItem
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === history.length - 1}
              onSelect={() => onSelectItem(item)}
              onDelete={() => handleDelete(item.id)}
              onMarkCleaned={() => handleMarkCleaned(item.id)}
              onAddAfterPhoto={() => handleAddAfterPhoto(item)}
              onViewComparison={() => handleViewComparison(item)}
            />
          ))
        )}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Before/After Comparison Modal */}
      {selectedComparison && selectedComparison.afterImageUri && (
        <Modal
          visible={true}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setSelectedComparison(null)}
        >
          <BeforeAfterComparison
            beforeImageUri={selectedComparison.imageUri}
            afterImageUri={selectedComparison.afterImageUri}
            itemName={selectedComparison.recommendation.itemIdentified}
            recommendation={selectedComparison.recommendation}
            onClose={() => setSelectedComparison(null)}
          />
        </Modal>
      )}
    </View>
  );
}

// Stat Card Component
interface StatCardProps {
  icon: string;
  value: string | number;
  label: string;
  color: string;
}

function StatCard({ icon, value, label, color }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <MaterialIcons name={icon as any} size={24} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Filter Chip Component
interface FilterChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  color?: string;
}

function FilterChip({ label, isActive, onPress, color = colors.primary }: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterChip,
        isActive && { backgroundColor: color + '20', borderColor: color },
      ]}
    >
      <Text style={[styles.filterChipText, isActive && { color }]}>{label}</Text>
    </Pressable>
  );
}

// Timeline Item Component
interface TimelineItemProps {
  item: ScanHistoryItem;
  isFirst: boolean;
  isLast: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onMarkCleaned: () => void;
  onAddAfterPhoto: () => void;
  onViewComparison: () => void;
}

function TimelineItem({
  item,
  isFirst,
  isLast,
  onSelect,
  onDelete,
  onMarkCleaned,
  onAddAfterPhoto,
  onViewComparison,
}: TimelineItemProps) {
  const [showActions, setShowActions] = useState(false);

  const getDangerColor = (level: string) => {
    switch (level) {
      case 'low': return colors.success;
      case 'medium': return colors.info;
      case 'high': return colors.warning;
      case 'extreme': return colors.danger;
      default: return colors.textMuted;
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const daysSinceCleaned = item.lastCleanedAt
    ? Math.floor((Date.now() - item.lastCleanedAt) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <View style={styles.timelineItem}>
      {/* Timeline Line */}
      {!isFirst && <View style={styles.timelineLine} />}
      
      {/* Timeline Dot */}
      <View
        style={[
          styles.timelineDot,
          { backgroundColor: getDangerColor(item.recommendation.dangerLevel) },
        ]}
      />

      {/* Content Card */}
      <Pressable
        onPress={onSelect}
        onLongPress={() => setShowActions(!showActions)}
        style={({ pressed }) => [
          styles.itemCard,
          pressed && styles.itemCardPressed,
        ]}
      >
        {/* Thumbnail */}
        <Image source={{ uri: item.imageUri }} style={styles.thumbnail} contentFit="cover" />

        {/* Info */}
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={1}>
            {item.recommendation.itemIdentified}
          </Text>
          <Text style={styles.itemDate}>{formatDate(item.scannedAt)}</Text>

          {/* Quick Stats */}
          <View style={styles.quickStats}>
            <View style={styles.quickStat}>
              <MaterialIcons
                name="warning"
                size={14}
                color={getDangerColor(item.recommendation.dangerLevel)}
              />
              <Text
                style={[
                  styles.quickStatText,
                  { color: getDangerColor(item.recommendation.dangerLevel) },
                ]}
              >
                {item.recommendation.dangerLevel.toUpperCase()}
              </Text>
            </View>

            <View style={styles.quickStat}>
              <MaterialIcons name="attach-money" size={14} color={colors.success} />
              <Text style={styles.quickStatText}>
                ${item.recommendation.estimatedCost.min}-${item.recommendation.estimatedCost.max}
              </Text>
            </View>

            {item.lastCleanedAt && (
              <View style={styles.quickStat}>
                <MaterialIcons name="check-circle" size={14} color={colors.success} />
                <Text style={styles.quickStatText}>
                  {daysSinceCleaned === 0
                    ? 'Cleaned today'
                    : `${daysSinceCleaned}d ago`}
                </Text>
              </View>
            )}
          </View>

          {item.cleaningCount > 0 && (
            <Text style={styles.cleaningCount}>
              Cleaned {item.cleaningCount} {item.cleaningCount === 1 ? 'time' : 'times'}
            </Text>
          )}
        </View>

        {/* Action Buttons */}
        {showActions ? (
          <View style={styles.actionButtons}>
            {item.afterImageUri ? (
              <Pressable onPress={onViewComparison} style={styles.actionButton}>
                <MaterialIcons name="photo" size={20} color={colors.info} />
              </Pressable>
            ) : (
              <Pressable onPress={onAddAfterPhoto} style={styles.actionButton}>
                <MaterialIcons name="add-a-photo" size={20} color={colors.primary} />
              </Pressable>
            )}
            <Pressable onPress={onMarkCleaned} style={styles.actionButton}>
              <MaterialIcons name="check" size={20} color={colors.success} />
            </Pressable>
            <Pressable onPress={onDelete} style={styles.actionButton}>
              <MaterialIcons name="delete" size={20} color={colors.danger} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.chevronContainer}>
            {item.afterImageUri && (
              <MaterialIcons name="photo" size={18} color={colors.success} style={{ marginRight: 4 }} />
            )}
            <MaterialIcons name="chevron-right" size={24} color={colors.textMuted} />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.surface,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  statsButton: {
    padding: spacing.sm,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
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
    marginBottom: spacing.md,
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
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  filterButtonActive: {
    backgroundColor: colors.primary + '15',
  },
  filterButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.primary,
  },
  clearFiltersButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  clearFiltersText: {
    fontSize: typography.sizes.sm,
    color: colors.danger,
    fontWeight: typography.weights.medium,
  },
  filterOptions: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  filterSectionTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
  },
  filterChips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  filterChipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  timeline: {
    flex: 1,
    paddingTop: spacing.lg,
  },
  timelineItem: {
    position: 'relative',
    paddingLeft: spacing.xl * 2,
    paddingRight: spacing.lg,
    marginBottom: spacing.lg,
  },
  timelineLine: {
    position: 'absolute',
    left: spacing.lg + 6,
    top: -spacing.lg,
    bottom: 0,
    width: 2,
    backgroundColor: colors.border,
  },
  timelineDot: {
    position: 'absolute',
    left: spacing.lg,
    top: spacing.md,
    width: 14,
    height: 14,
    borderRadius: borderRadius.full,
    borderWidth: 3,
    borderColor: colors.background,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemCardPressed: {
    opacity: 0.7,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceLight,
  },
  itemInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  itemName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  itemDate: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  quickStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  quickStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  quickStatText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  cleaningCount: {
    fontSize: typography.sizes.xs,
    color: colors.success,
    fontWeight: typography.weights.medium,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    padding: spacing.sm,
  },
  chevronContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.textMuted,
  },
  emptyAction: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  bottomSpacer: {
    height: 100,
  },
});
