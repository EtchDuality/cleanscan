import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  Pressable,
  Platform 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useChemicalChecker } from '@/hooks/useChemicalChecker';
import { Chemical, Incompatibility } from '@/services/chemicalSafety';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';

interface ChemicalCheckerProps {
  onClose: () => void;
}

export function ChemicalChecker({ onClose }: ChemicalCheckerProps) {
  const {
    selectedChemicals,
    searchQuery,
    setSearchQuery,
    compatibilityResult,
    addChemical,
    removeChemical,
    clearAll,
    getSearchResults,
    getSelectedChemicalDetails,
  } = useChemicalChecker();

  const [showSearch, setShowSearch] = useState(true);
  const [expandedAlternatives, setExpandedAlternatives] = useState<Set<number>>(new Set());

  const searchResults = getSearchResults();
  const selectedDetails = getSelectedChemicalDetails();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'extreme': return colors.danger;
      case 'danger': return colors.danger;
      case 'warning': return colors.warning;
      case 'caution': return colors.warning;
      case 'safe': return colors.success;
      default: return colors.textMuted;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'extreme': return 'dangerous';
      case 'danger': return 'warning';
      case 'warning': return 'report-problem';
      case 'caution': return 'info';
      case 'safe': return 'check-circle';
      default: return 'help';
    }
  };

  const toggleAlternative = (index: number) => {
    setExpandedAlternatives(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="science" size={24} color={colors.primary} />
          <Text style={styles.headerTitle}>Chemical Safety Checker</Text>
        </View>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
        >
          <MaterialIcons name="close" size={24} color={colors.text} />
        </Pressable>
      </View>

      {/* Selected Chemicals */}
      {selectedChemicals.length > 0 && (
        <View style={styles.selectedSection}>
          <View style={styles.selectedHeader}>
            <Text style={styles.selectedTitle}>
              Selected Chemicals ({selectedChemicals.length})
            </Text>
            <Pressable onPress={clearAll}>
              <Text style={styles.clearText}>Clear All</Text>
            </Pressable>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectedList}
          >
            {selectedDetails.map(chem => (
              <View key={chem.id} style={styles.selectedChip}>
                <Text style={styles.selectedChipText} numberOfLines={1}>
                  {chem.name.split('(')[0].trim()}
                </Text>
                <Pressable onPress={() => removeChemical(chem.id)}>
                  <MaterialIcons name="close" size={16} color={colors.text} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Compatibility Result */}
      {compatibilityResult && (
        <View style={[
          styles.resultSection,
          { backgroundColor: getSeverityColor(compatibilityResult.severity) + '15' }
        ]}>
          <View style={styles.resultHeader}>
            <MaterialIcons 
              name={getSeverityIcon(compatibilityResult.severity) as any}
              size={32}
              color={getSeverityColor(compatibilityResult.severity)}
            />
            <View style={styles.resultHeaderText}>
              <Text style={[
                styles.resultMessage,
                { color: getSeverityColor(compatibilityResult.severity) }
              ]}>
                {compatibilityResult.message}
              </Text>
              {compatibilityResult.details && (
                <Text style={styles.resultDetails}>{compatibilityResult.details}</Text>
              )}
            </View>
          </View>

          {/* Incompatibilities with Alternatives */}
          {compatibilityResult.incompatibilities && compatibilityResult.incompatibilities.length > 0 && (
            <View style={styles.incompatibilitiesSection}>
              {compatibilityResult.incompatibilities.map((incomp, index) => (
                <IncompatibilityCard
                  key={index}
                  incompatibility={incomp}
                  isExpanded={expandedAlternatives.has(index)}
                  onToggle={() => toggleAlternative(index)}
                />
              ))}
            </View>
          )}

          {/* Safe Mixing Instructions */}
          {compatibilityResult.safeMixingInstructions && (
            <View style={styles.instructionsSection}>
              <Text style={styles.instructionsTitle}>Safety Guidelines:</Text>
              {compatibilityResult.safeMixingInstructions.map((instruction, i) => (
                <View key={i} style={styles.instructionItem}>
                  <MaterialIcons 
                    name="check-circle-outline" 
                    size={16} 
                    color={colors.success} 
                  />
                  <Text style={styles.instructionText}>{instruction}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchHeader}>
          <Text style={styles.searchTitle}>Add Chemicals</Text>
          <Pressable onPress={() => setShowSearch(!showSearch)}>
            <MaterialIcons 
              name={showSearch ? 'expand-less' : 'expand-more'} 
              size={24} 
              color={colors.textSecondary} 
            />
          </Pressable>
        </View>

        {showSearch && (
          <>
            <View style={styles.searchInputContainer}>
              <MaterialIcons name="search" size={20} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search chemicals (e.g., bleach, vinegar)..."
                placeholderTextColor={colors.textMuted}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')}>
                  <MaterialIcons name="clear" size={20} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            <ScrollView 
              style={styles.resultsScroll}
              showsVerticalScrollIndicator={false}
            >
              {searchResults.map(chem => (
                <ChemicalItem
                  key={chem.id}
                  chemical={chem}
                  isSelected={selectedChemicals.includes(chem.id)}
                  onPress={() => {
                    if (selectedChemicals.includes(chem.id)) {
                      removeChemical(chem.id);
                    } else {
                      addChemical(chem.id);
                    }
                  }}
                />
              ))}
              <View style={styles.bottomSpacer} />
            </ScrollView>
          </>
        )}
      </View>
    </View>
  );
}

// Chemical Item Component
interface ChemicalItemProps {
  chemical: Chemical;
  isSelected: boolean;
  onPress: () => void;
}

function ChemicalItem({ chemical, isSelected, onPress }: ChemicalItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={[styles.chemicalItem, isSelected && styles.chemicalItemSelected]}>
      <Pressable 
        onPress={onPress}
        style={styles.chemicalItemHeader}
      >
        <MaterialIcons
          name={isSelected ? 'check-box' : 'check-box-outline-blank'}
          size={24}
          color={isSelected ? colors.primary : colors.textMuted}
        />
        <View style={styles.chemicalItemContent}>
          <Text style={styles.chemicalName}>{chemical.name}</Text>
          <Text style={styles.chemicalCategory}>{chemical.category.toUpperCase()}</Text>
        </View>
        <Pressable onPress={() => setIsExpanded(!isExpanded)}>
          <MaterialIcons
            name={isExpanded ? 'expand-less' : 'expand-more'}
            size={24}
            color={colors.textSecondary}
          />
        </Pressable>
      </Pressable>

      {isExpanded && (
        <View style={styles.chemicalDetails}>
          {chemical.phLevel && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>pH Level:</Text>
              <Text style={styles.detailValue}>{chemical.phLevel}</Text>
            </View>
          )}
          
          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Common Names:</Text>
            <Text style={styles.detailText}>{chemical.commonNames.join(', ')}</Text>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Uses:</Text>
            {chemical.uses.map((use, i) => (
              <Text key={i} style={styles.detailListItem}>• {use}</Text>
            ))}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailSectionTitle}>Hazards:</Text>
            {chemical.hazards.map((hazard, i) => (
              <View key={i} style={styles.hazardItem}>
                <MaterialIcons name="warning" size={14} color={colors.warning} />
                <Text style={styles.hazardText}>{hazard}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

// Incompatibility Card Component
interface IncompatibilityCardProps {
  incompatibility: Incompatibility;
  isExpanded: boolean;
  onToggle: () => void;
}

function IncompatibilityCard({ incompatibility, isExpanded, onToggle }: IncompatibilityCardProps) {
  return (
    <View style={styles.incompCard}>
      <View style={styles.incompHeader}>
        <View style={styles.incompHeaderLeft}>
          <MaterialIcons name="dangerous" size={24} color={colors.danger} />
          <Text style={styles.incompReason}>{incompatibility.reason}</Text>
        </View>
      </View>
      
      <Text style={styles.incompConsequence}>{incompatibility.consequence}</Text>

      <Pressable onPress={onToggle} style={styles.alternativesToggle}>
        <Text style={styles.alternativesToggleText}>
          {isExpanded ? 'Hide' : 'Show'} Safe Alternatives ({incompatibility.alternatives.length})
        </Text>
        <MaterialIcons
          name={isExpanded ? 'expand-less' : 'expand-more'}
          size={20}
          color={colors.primary}
        />
      </Pressable>

      {isExpanded && (
        <View style={styles.alternativesList}>
          {incompatibility.alternatives.map((alt, i) => (
            <View key={i} style={styles.alternativeItem}>
              <View style={styles.alternativeHeader}>
                <MaterialIcons name="lightbulb" size={18} color={colors.warning} />
                <Text style={styles.alternativeTitle}>{alt.title}</Text>
              </View>
              <Text style={styles.alternativeDesc}>{alt.description}</Text>
              <View style={styles.saferOption}>
                <MaterialIcons name="verified" size={16} color={colors.success} />
                <Text style={styles.saferOptionText}>{alt.saferOption}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  closeBtn: {
    padding: spacing.sm,
  },
  closeBtnPressed: {
    opacity: 0.5,
  },
  selectedSection: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  selectedTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  clearText: {
    fontSize: typography.sizes.sm,
    color: colors.danger,
    fontWeight: typography.weights.medium,
  },
  selectedList: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  selectedChipText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
    maxWidth: 120,
  },
  resultSection: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  resultHeaderText: {
    flex: 1,
  },
  resultMessage: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  resultDetails: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  incompatibilitiesSection: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  incompCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
  },
  incompHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  incompHeaderLeft: {
    flexDirection: 'row',
    gap: spacing.sm,
    flex: 1,
  },
  incompReason: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    flex: 1,
  },
  incompConsequence: {
    fontSize: typography.sizes.sm,
    color: colors.danger,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  alternativesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  alternativesToggleText: {
    fontSize: typography.sizes.sm,
    color: colors.primary,
    fontWeight: typography.weights.medium,
  },
  alternativesList: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  alternativeItem: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
  },
  alternativeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  alternativeTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  alternativeDesc: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  saferOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.success + '15',
    borderRadius: borderRadius.sm,
  },
  saferOptionText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.success,
    fontWeight: typography.weights.medium,
  },
  instructionsSection: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
  },
  instructionsTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  instructionItem: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
    alignItems: 'flex-start',
  },
  instructionText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  searchSection: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  searchTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? spacing.md : spacing.xs,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  resultsScroll: {
    flex: 1,
  },
  chemicalItem: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  chemicalItemSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  chemicalItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  chemicalItemContent: {
    flex: 1,
  },
  chemicalName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  chemicalCategory: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.semibold,
  },
  chemicalDetails: {
    padding: spacing.md,
    paddingTop: 0,
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  detailSection: {
    gap: spacing.xs,
  },
  detailSectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  detailText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  detailListItem: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
    lineHeight: 18,
  },
  hazardItem: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  hazardText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  bottomSpacer: {
    height: 100,
  },
});
