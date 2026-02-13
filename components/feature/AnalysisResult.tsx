import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Modal, Share, Platform } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { CleaningRecommendation, DetailedStep } from '@/services/cleaningAnalysis';
import { colors, spacing, typography, borderRadius } from '@/constants/theme';
import { useSafetyValidator } from '@/hooks/useSafetyValidator';
import { ValidationResult } from '@/services/safetyValidator';
import { analytics } from '@/services/analytics';

interface AnalysisResultProps {
  result?: CleaningRecommendation;
  protocol?: CleaningRecommendation;
  imageUri: string;
  onReset?: () => void;
  onClose?: () => void;
  onSaveRecipe?: (name: string) => void;
  onRequestFallback?: () => void;
  onStartGuided?: () => void;
  onStartGuidedMode?: () => void;
}

export function AnalysisResult({ result, protocol, imageUri, onReset, onClose, onSaveRecipe, onRequestFallback, onStartGuided, onStartGuidedMode }: AnalysisResultProps) {
  const actualResult = result || protocol;
  const handleReset = onReset || onClose;
  const handleStartGuidedMode = onStartGuidedMode || onStartGuided;
  
  if (!actualResult) {
    return null;
  }
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['summary', 'safety']));
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [recipeName, setRecipeName] = useState(actualResult.itemIdentified);
  const [showConfidenceGate, setShowConfidenceGate] = useState(false);
  const [showSafetyGate, setShowSafetyGate] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [userConfirmedRisk, setUserConfirmedRisk] = useState(false);
  
  const { validateProtocol } = useSafetyValidator();
  
  // Run safety validation on mount
  useEffect(() => {
    const chemicals = [
      ...(actualResult.supplies?.required || []),
      ...(actualResult.cleaningChemistry?.activeIngredients || []),
    ];
    
    const validation = validateProtocol({
      material: actualResult.materialAnalysis?.primaryMaterial || actualResult.itemIdentified,
      chemicals,
      confidence: actualResult.confidence,
      dangerLevel: actualResult.dangerLevel,
      protocol_id: actualResult.protocol_id,
      fallback_protocol_id: actualResult.confidence_handling?.safe_fallback_protocol_reference,
    });
    
    setValidationResult(validation);
    
    // Track validation blocks
    if (!validation.isAllowed) {
      analytics.trackEvent('validation_blocked', {
        protocol_id: actualResult.protocol_id,
        blocks: validation.blocks.join('; '),
      });
    }
    
    // Show confidence gate if confidence < 0.70
    if (actualResult.confidence < 0.70) {
      setShowConfidenceGate(true);
    }
    
    // Show safety gate if validation requires confirmation
    if (!validation.isAllowed || (validation.requiresConfirmation && !userConfirmedRisk)) {
      setShowSafetyGate(true);
    }
  }, [actualResult, validateProtocol, userConfirmedRisk]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const getDangerColor = () => {
    switch (actualResult.dangerLevel) {
      case 'extreme': return colors.danger;
      case 'high': return colors.danger;
      case 'medium': return colors.warning;
      case 'low': return colors.success;
      default: return colors.textMuted;
    }
  };

  const handleSave = () => {
    if (onSaveRecipe && recipeName.trim()) {
      onSaveRecipe(recipeName.trim());
      setShowSaveDialog(false);
    }
  };
  
  const handleShare = async () => {
    try {
      const protocolVersion = actualResult.version || '1.0.0';
      const shareMessage = [
        `🧹 CleanScan Protocol: ${actualResult.title || actualResult.itemIdentified}`,
        ``,
        `📋 Protocol: ${actualResult.protocol_id} v${protocolVersion}`,
        `🎯 Confidence: ${Math.round(actualResult.confidence * 100)}%`,
        `⚠️ Danger Level: ${actualResult.dangerLevel.toUpperCase()}`,
        ``,
        `📝 Summary:`,
        actualResult.quickSummary,
        ``,
        `🔧 Required Supplies:`,
        ...(actualResult.supplies?.required || []).map(s => `• ${s}`),
        ``,
        `🚫 Avoid:`,
        ...(actualResult.avoid?.avoid_chemicals || []).map(c => `• ${c}`),
        ...(actualResult.avoid?.avoid_methods || []).map(m => `• ${m}`),
        ``,
        `✨ Steps:`,
        ...(actualResult.detailedSteps || []).map((step, i) => {
          if (typeof step === 'string') {
            return `${i + 1}. ${step}`;
          } else {
            return `${step.step_number || step.number || i + 1}. ${step.instruction || step.action || ''}`;
          }
        }),
        ``,
        `💡 Why it works:`,
        actualResult.whyItWorks || '',
        ``,
        `⚠️ Safety: Always perform spot test first`,
        ``,
        `Powered by CleanScan AI`,
      ].join('\n');
      
      const result = await Share.share({
        message: shareMessage,
        title: `CleanScan: ${actualResult.title || actualResult.itemIdentified}`,
      });
      
      if (result.action === Share.sharedAction) {
        analytics.trackEvent('protocol_shared', {
          protocol_id: actualResult.protocol_id,
          version: protocolVersion,
          method: result.activityType || 'unknown',
        });
      }
    } catch (error) {
      console.error('[Share] Failed to share protocol:', error);
    }
  };
  
  const handleConfidenceAccept = () => {
    setShowConfidenceGate(false);
  };
  
  const handleConfidenceUseFallback = () => {
    if (onRequestFallback) {
      onRequestFallback();
    } else {
      onReset();
    }
  };
  
  const handleSafetyAccept = () => {
    setUserConfirmedRisk(true);
    setShowSafetyGate(false);
  };
  
  const handleSafetyCancel = () => {
    if (handleReset) handleReset();
  };
  
  // Block rendering if gates are active
  const isBlocked = showConfidenceGate || showSafetyGate;

  return (
    <View style={styles.container}>
      {/* Confidence Gate Modal */}
      <Modal visible={showConfidenceGate} transparent animationType="fade">
        <View style={styles.gateOverlay}>
          <View style={styles.gateCard}>
            <MaterialIcons name="warning" size={48} color={colors.warning} />
            <Text style={styles.gateTitle}>Low Confidence Detection</Text>
            <Text style={styles.gateMessage}>
              We're only {Math.round(actualResult.confidence * 100)}% confident about this identification.
              {actualResult.confidence_handling?.clarifying_questions && actualResult.confidence_handling.clarifying_questions.length > 0 && (
                ` ${actualResult.confidence_handling.clarifying_questions[0]}`
              )}
            </Text>
            <View style={styles.gateButtons}>
              <Pressable
                onPress={handleConfidenceUseFallback}
                style={({ pressed }) => [
                  styles.gateButtonSecondary,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.gateButtonSecondaryText}>Use Safe Method</Text>
              </Pressable>
              <Pressable
                onPress={handleConfidenceAccept}
                style={({ pressed }) => [
                  styles.gateButtonPrimary,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.gateButtonPrimaryText}>Proceed Anyway</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Safety Gate Modal */}
      <Modal visible={showSafetyGate} transparent animationType="fade">
        <View style={styles.gateOverlay}>
          <View style={styles.gateCard}>
            {validationResult?.blocks && validationResult.blocks.length > 0 ? (
              <MaterialIcons name="block" size={48} color={colors.danger} />
            ) : (
              <MaterialIcons name="warning" size={48} color={colors.warning} />
            )}
            <Text style={styles.gateTitle}>Safety Check</Text>
            
            {validationResult?.blocks && validationResult.blocks.length > 0 && (
              <View style={styles.gateBlocksSection}>
                {validationResult.blocks.map((block, i) => (
                  <Text key={i} style={styles.gateBlockText}>{block}</Text>
                ))}
              </View>
            )}
            
            {validationResult?.warnings && validationResult.warnings.length > 0 && (
              <View style={styles.gateWarningsSection}>
                {validationResult.warnings.map((warning, i) => (
                  <Text key={i} style={styles.gateWarningText}>{warning}</Text>
                ))}
              </View>
            )}
            
            {validationResult?.spotTestRequired && (
              <View style={styles.gateSpotTest}>
                <MaterialIcons name="science" size={20} color={colors.info} />
                <Text style={styles.gateSpotTestText}>
                  SPOT TEST REQUIRED: Apply to hidden area first and wait 10 minutes
                </Text>
              </View>
            )}
            
            <View style={styles.gateButtons}>
              <Pressable
                onPress={handleSafetyCancel}
                style={({ pressed }) => [
                  styles.gateButtonSecondary,
                  pressed && styles.buttonPressed,
                ]}
              >
                <Text style={styles.gateButtonSecondaryText}>Cancel</Text>
              </Pressable>
              {validationResult?.isAllowed && (
                <Pressable
                  onPress={handleSafetyAccept}
                  style={({ pressed }) => [
                    styles.gateButtonPrimary,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Text style={styles.gateButtonPrimaryText}>I Understand</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
      
      <ScrollView 
        style={[styles.scrollView, isBlocked && styles.scrollViewBlocked]} 
        showsVerticalScrollIndicator={false}
        pointerEvents={isBlocked ? 'none' : 'auto'}
      >
        {/* Header Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} contentFit="cover" transition={200} />
          <View style={styles.imageOverlay}>
            <Pressable
              onPress={onReset}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            >
              <MaterialIcons name="close" size={24} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={handleShare}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            >
              <MaterialIcons name="share" size={24} color={colors.text} />
            </Pressable>
            {onSaveRecipe && (
              <Pressable
                onPress={() => setShowSaveDialog(true)}
                style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
              >
                <MaterialIcons name="bookmark-border" size={24} color={colors.text} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Item Identification */}
        <View style={styles.header}>
          <Text style={styles.itemName}>{actualResult.title || actualResult.itemIdentified}</Text>
          <Text style={styles.protocolId}>
            Protocol: {actualResult.protocol_id} {actualResult.version ? `v${actualResult.version}` : ''}
          </Text>
          {actualResult.userGoal && (
            <Text style={styles.userGoal}>Goal: {actualResult.userGoal}</Text>
          )}
          <View style={styles.metaRow}>
            <View style={styles.badge}>
              <MaterialIcons name="check-circle" size={14} color={colors.success} />
              <Text style={[styles.badgeText, { color: colors.success }]}>
                {Math.round(actualResult.confidence * 100)}% match
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: getDangerColor() + '20' }]}>
              <MaterialIcons name="warning" size={14} color={getDangerColor()} />
              <Text style={[styles.badgeText, { color: getDangerColor() }]}>
                {actualResult.dangerLevel.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Material Analysis */}
        {actualResult.materialAnalysis && (
          <ExpandableCard
            title="Material Analysis"
            icon="science"
            isExpanded={expandedSections.has('material')}
            onToggle={() => toggleSection('material')}
          >
            <InfoRow label="Material" value={actualResult.materialAnalysis.primaryMaterial} />
            <InfoRow label="Finish" value={actualResult.materialAnalysis.finish} />
            <InfoRow label="Hardness" value={actualResult.materialAnalysis.hardness.toUpperCase()} />
            <InfoRow label="Porosity" value={actualResult.materialAnalysis.porosity} />
            <InfoRow label="Heat Tolerance" value={actualResult.materialAnalysis.heatTolerance} />
            {actualResult.materialAnalysis.chemicalSensitivity.length > 0 && (
              <View style={styles.listSection}>
                <Text style={styles.listTitle}>Chemical Sensitivities:</Text>
                {actualResult.materialAnalysis.chemicalSensitivity.map((item, i) => (
                  <Text key={i} style={styles.listItem}>• {item}</Text>
                ))}
              </View>
            )}
          </ExpandableCard>
        )}

        {/* Contaminant Analysis */}
        {result.contaminantAnalysis && (
          <ExpandableCard
            title="Contaminant Analysis"
            icon="search"
            isExpanded={expandedSections.has('contaminant')}
            onToggle={() => toggleSection('contaminant')}
          >
            <InfoRow label="Type" value={result.contaminantAnalysis.type} />
            <InfoRow label="Severity" value={result.contaminantAnalysis.severity.toUpperCase()} />
            <InfoRow label="Age" value={result.contaminantAnalysis.age} />
            {result.contaminantAnalysis.rootCause && (
              <InfoRow label="Root Cause" value={result.contaminantAnalysis.rootCause} />
            )}
            {result.contaminantAnalysis.characteristics.length > 0 && (
              <View style={styles.listSection}>
                <Text style={styles.listTitle}>Characteristics:</Text>
                {result.contaminantAnalysis.characteristics.map((item, i) => (
                  <Text key={i} style={styles.listItem}>• {item}</Text>
                ))}
              </View>
            )}
          </ExpandableCard>
        )}

        {/* Constraints */}
        {result.constraints && result.constraints.length > 0 && (
          <ExpandableCard
            title="Constraints & Considerations"
            icon="report"
            isExpanded={expandedSections.has('constraints')}
            onToggle={() => toggleSection('constraints')}
          >
            {result.constraints.map((constraint, i) => (
              <View key={i} style={styles.constraintItem}>
                <Text style={styles.constraintType}>{constraint.type.replace(/-/g, ' ').toUpperCase()}</Text>
                <Text style={styles.constraintDesc}>{constraint.description}</Text>
                <Text style={styles.constraintImpact}>Impact: {constraint.impact}</Text>
              </View>
            ))}
          </ExpandableCard>
        )}

        {/* Quick Summary */}
        <ExpandableCard
          title="Quick Summary"
          icon="lightbulb"
          isExpanded={expandedSections.has('summary')}
          onToggle={() => toggleSection('summary')}
        >
          <Text style={styles.summaryText}>{result.quickSummary}</Text>
        </ExpandableCard>

        {/* Cleaning Chemistry */}
        {result.cleaningChemistry && (
          <ExpandableCard
            title="Cleaning Chemistry"
            icon="auto-fix-high"
            isExpanded={expandedSections.has('chemistry')}
            onToggle={() => toggleSection('chemistry')}
          >
            <InfoRow label="Mechanism" value={result.cleaningChemistry.primaryMechanism} />
            <InfoRow label="pH Level" value={result.cleaningChemistry.phLevel} />
            <InfoRow label="Dwell Time" value={result.cleaningChemistry.dwellTime} />
            <View style={styles.listSection}>
              <Text style={styles.listTitle}>Active Ingredients:</Text>
              {result.cleaningChemistry.activeIngredients.map((ing, i) => (
                <Text key={i} style={styles.listItem}>• {ing}</Text>
              ))}
            </View>
            <View style={styles.explanation}>
              <MaterialIcons name="info" size={18} color={colors.primary} />
              <Text style={styles.explanationText}>{result.cleaningChemistry.reactionExplanation}</Text>
            </View>
          </ExpandableCard>
        )}

        {/* Safety Protocol - Always visible if high/extreme */}
        {result.safetyProtocol && (
          <ExpandableCard
            title="Safety Protocol"
            icon="health-and-safety"
            isExpanded={expandedSections.has('safety')}
            onToggle={() => toggleSection('safety')}
            highlight={result.dangerLevel === 'high' || result.dangerLevel === 'extreme'}
          >
            {result.safetyProtocol.requiredPPE.length > 0 && (
              <View style={styles.listSection}>
                <Text style={styles.listTitle}>Required PPE:</Text>
                {result.safetyProtocol.requiredPPE.map((ppe, i) => (
                  <Text key={i} style={styles.safetyItem}>✓ {ppe}</Text>
                ))}
              </View>
            )}
            <InfoRow label="Ventilation" value={result.safetyProtocol.ventilationRequirements} />
            
            {result.safetyProtocol.prohibitedMixing.length > 0 && (
              <View style={styles.prohibitedSection}>
                <Text style={styles.prohibitedTitle}>⛔ NEVER MIX:</Text>
                {result.safetyProtocol.prohibitedMixing.map((mix, i) => (
                  <View key={i} style={styles.prohibitedItem}>
                    <Text style={styles.prohibitedChems}>{mix.never.join(' + ')}</Text>
                    <Text style={styles.prohibitedReason}>{mix.reason}</Text>
                    <Text style={styles.prohibitedConsequence}>⚠️ {mix.consequence}</Text>
                  </View>
                ))}
              </View>
            )}
            
            {result.safetyProtocol.emergencyProcedures.length > 0 && (
              <View style={styles.listSection}>
                <Text style={styles.listTitle}>Emergency Procedures:</Text>
                {result.safetyProtocol.emergencyProcedures.map((proc, i) => (
                  <Text key={i} style={styles.listItem}>• {proc}</Text>
                ))}
              </View>
            )}
          </ExpandableCard>
        )}

        {/* Detailed Steps - Enhanced with temps & timing */}
        <ExpandableCard
          title="Step-by-Step Instructions"
          icon="format-list-numbered"
          isExpanded={expandedSections.has('steps')}
          onToggle={() => toggleSection('steps')}
        >
          <View style={styles.stepsList}>
            {result.detailedSteps.map((step: string | DetailedStep, index) => {
              if (typeof step === 'string') {
                // Legacy format
                return (
                  <View key={index} style={styles.stepItem}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                );
              } else {
                // Expert format with DetailedStep
                return (
                  <View key={index} style={styles.expertStep}>
                    <View style={styles.stepHeader}>
                      <View style={styles.stepNumber}>
                        <Text style={styles.stepNumberText}>{step.number}</Text>
                      </View>
                      <Text style={styles.stepAction}>{step.action}</Text>
                    </View>
                    <View style={styles.stepDetails}>
                      {step.temperature && (
                        <DetailItem icon="thermostat" label="Temp" value={step.temperature} />
                      )}
                      <DetailItem icon="schedule" label="Time" value={step.timing} />
                    </View>
                    <Text style={styles.stepTechnique}>Technique: {step.technique}</Text>
                    <View style={styles.checkpoint}>
                      <MaterialIcons name="check-circle-outline" size={16} color={colors.success} />
                      <Text style={styles.checkpointText}>{step.checkPoint}</Text>
                    </View>
                  </View>
                );
              }
            })}
          </View>
        </ExpandableCard>

        {/* Why It Works */}
        {result.whyItWorks && (
          <ExpandableCard
            title="Why It Works"
            icon="psychology"
            isExpanded={expandedSections.has('why')}
            onToggle={() => toggleSection('why')}
          >
            <Text style={styles.explanationText}>{result.whyItWorks}</Text>
          </ExpandableCard>
        )}

        {/* What NOT To Do */}
        {result.whatNotToDo && result.whatNotToDo.length > 0 && (
          <ExpandableCard
            title="What NOT To Do"
            icon="block"
            isExpanded={expandedSections.has('donts')}
            onToggle={() => toggleSection('donts')}
            highlight
          >
            {result.whatNotToDo.map((dont, i) => (
              <View key={i} style={styles.dontItem}>
                <MaterialIcons name="cancel" size={20} color={colors.danger} />
                <Text style={styles.dontText}>{dont}</Text>
              </View>
            ))}
          </ExpandableCard>
        )}

        {/* Tools & Supplies */}
        <ExpandableCard
          title="Tools & Supplies"
          icon="build"
          isExpanded={expandedSections.has('tools')}
          onToggle={() => toggleSection('tools')}
        >
          <View style={styles.toolsList}>
            {result.tools.map((tool, index) => (
              <View key={index} style={styles.toolItem}>
                <MaterialIcons
                  name={tool.required ? 'check-box' : 'check-box-outline-blank'}
                  size={20}
                  color={tool.required ? colors.primary : colors.textMuted}
                />
                <View style={styles.toolContent}>
                  <Text style={styles.toolName}>
                    {tool.name}
                    {tool.required && <Text style={styles.requiredTag}> (Required)</Text>}
                  </Text>
                  {tool.alternatives && (
                    <Text style={styles.toolAlternatives}>
                      Or: {tool.alternatives.join(', ')}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </ExpandableCard>

        {/* Cost Estimate */}
        <ExpandableCard
          title="Cost Estimate"
          icon="attach-money"
          isExpanded={expandedSections.has('cost')}
          onToggle={() => toggleSection('cost')}
          badge={`$${result.estimatedCost.min}-${result.estimatedCost.max}`}
        >
          <View style={styles.costContent}>
            {result.estimatedCost.breakdown.map((item, index) => (
              <View key={index} style={styles.costItem}>
                <Text style={styles.costItemName}>{item.item}</Text>
                <Text style={styles.costItemPrice}>{item.cost}</Text>
              </View>
            ))}
            {result.estimatedCost.diyOption && (
              <View style={styles.diyTip}>
                <MaterialIcons name="emoji-objects" size={18} color={colors.warning} />
                <Text style={styles.diyText}>{result.estimatedCost.diyOption}</Text>
              </View>
            )}
          </View>
        </ExpandableCard>

        {/* Finish & Protect */}
        {result.finishProtect && (
          <ExpandableCard
            title="Finish & Protect"
            icon="shield"
            isExpanded={expandedSections.has('finish')}
            onToggle={() => toggleSection('finish')}
          >
            {result.finishProtect.finalRinse && <InfoRow label="Final Rinse" value={result.finishProtect.finalRinse} />}
            <InfoRow label="Drying" value={result.finishProtect.drying} />
            {result.finishProtect.sealing && <InfoRow label="Sealing" value={result.finishProtect.sealing} />}
            {result.finishProtect.protection && <InfoRow label="Protection" value={result.finishProtect.protection} />}
            {result.finishProtect.curingTime && <InfoRow label="Curing Time" value={result.finishProtect.curingTime} />}
          </ExpandableCard>
        )}

        {/* Maintenance Schedule */}
        {result.maintenanceSchedule && (
          <ExpandableCard
            title="Maintenance Schedule"
            icon="event-repeat"
            isExpanded={expandedSections.has('maintenance')}
            onToggle={() => toggleSection('maintenance')}
          >
            {result.maintenanceSchedule.daily && <InfoRow label="Daily" value={result.maintenanceSchedule.daily} />}
            {result.maintenanceSchedule.weekly && <InfoRow label="Weekly" value={result.maintenanceSchedule.weekly} />}
            {result.maintenanceSchedule.monthly && <InfoRow label="Monthly" value={result.maintenanceSchedule.monthly} />}
            {result.maintenanceSchedule.quarterly && <InfoRow label="Quarterly" value={result.maintenanceSchedule.quarterly} />}
            {result.maintenanceSchedule.annual && <InfoRow label="Annual" value={result.maintenanceSchedule.annual} />}
            {result.maintenanceSchedule.preventiveTips.length > 0 && (
              <View style={styles.listSection}>
                <Text style={styles.listTitle}>Preventive Tips:</Text>
                {result.maintenanceSchedule.preventiveTips.map((tip, i) => (
                  <Text key={i} style={styles.listItem}>• {tip}</Text>
                ))}
              </View>
            )}
          </ExpandableCard>
        )}

        {/* When to Call a Professional */}
        {result.whenToCallPro && result.whenToCallPro.length > 0 && (
          <ExpandableCard
            title="When to Call a Professional"
            icon="support-agent"
            isExpanded={expandedSections.has('pro')}
            onToggle={() => toggleSection('pro')}
          >
            {result.whenToCallPro.map((reason, i) => (
              <View key={i} style={styles.proItem}>
                <MaterialIcons name="phone" size={18} color={colors.info} />
                <Text style={styles.proText}>{reason}</Text>
              </View>
            ))}
          </ExpandableCard>
        )}

        {/* Money-Saving Alternatives */}
        {result.alternatives && result.alternatives.length > 0 && (
          <ExpandableCard
            title="Money-Saving Alternatives"
            icon="savings"
            isExpanded={expandedSections.has('alternatives')}
            onToggle={() => toggleSection('alternatives')}
          >
            {result.alternatives.map((alt, i) => (
              <View key={i} style={styles.alternativeItem}>
                <Text style={styles.alternativeTitle}>{alt.title}</Text>
                <Text style={styles.alternativeDesc}>{alt.description}</Text>
                {alt.costSavings && (
                  <Text style={styles.alternativeSavings}>💰 {alt.costSavings}</Text>
                )}
              </View>
            ))}
          </ExpandableCard>
        )}

        {/* Pro Tips */}
        {result.tips && result.tips.length > 0 && (
          <ExpandableCard
            title="Pro Tips"
            icon="stars"
            isExpanded={expandedSections.has('tips')}
            onToggle={() => toggleSection('tips')}
          >
            {result.tips.map((tip, i) => (
              <View key={i} style={styles.tipItem}>
                <MaterialIcons name="star" size={18} color={colors.warning} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </ExpandableCard>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom Action */}
      <View style={styles.bottomAction}>
        {handleStartGuidedMode && actualResult.detailedSteps && actualResult.detailedSteps.length > 0 && (
          <Pressable
            onPress={() => {
              analytics.trackEvent('guided_started', {
                protocol_id: actualResult.protocol_id,
                step_count: actualResult.detailedSteps.length,
              });
              handleStartGuidedMode();
            }}
            style={({ pressed }) => [styles.guidedModeButton, pressed && styles.buttonPressed]}
          >
            <MaterialIcons name="play-arrow" size={24} color={colors.background} />
            <Text style={styles.guidedModeText}>Start Guided Mode</Text>
          </Pressable>
        )}
        {handleReset && (
          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [
              styles.newScanButton,
              handleStartGuidedMode && styles.newScanButtonSecondary,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons 
              name="camera-alt" 
              size={24} 
              color={handleStartGuidedMode ? colors.primary : colors.background} 
            />
            <Text style={[
              styles.newScanText,
              handleStartGuidedMode && styles.newScanTextSecondary,
            ]}>
              Scan Another Item
            </Text>
          </Pressable>
        )}
      </View>

      {/* Save Dialog */}
      {showSaveDialog && (
        <View style={styles.saveDialog}>
          <View style={styles.saveDialogContent}>
            <Text style={styles.saveDialogTitle}>Save Cleaning Recipe</Text>
            <TextInput
              style={styles.saveDialogInput}
              value={recipeName}
              onChangeText={setRecipeName}
              placeholder="Recipe name..."
              placeholderTextColor={colors.textMuted}
              autoFocus
            />
            <View style={styles.saveDialogActions}>
              <Pressable
                onPress={() => setShowSaveDialog(false)}
                style={({ pressed }) => [styles.dialogButton, pressed && styles.buttonPressed]}
              >
                <Text style={styles.dialogButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [styles.dialogButtonPrimary, pressed && styles.buttonPressed]}
              >
                <Text style={styles.dialogButtonTextPrimary}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

// Helper Components
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}:</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function DetailItem({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.detailItem}>
      <MaterialIcons name={icon as any} size={16} color={colors.textMuted} />
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

interface ExpandableCardProps {
  title: string;
  icon: string;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  badge?: string;
  highlight?: boolean;
}

function ExpandableCard({ title, icon, isExpanded, onToggle, children, badge, highlight }: ExpandableCardProps) {
  return (
    <View style={[styles.card, highlight && styles.cardHighlight]}>
      <Pressable onPress={onToggle} style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <MaterialIcons
            name={icon as any}
            size={22}
            color={highlight ? colors.danger : colors.primary}
          />
          <Text style={styles.cardTitle}>{title}</Text>
        </View>
        <View style={styles.cardHeaderRight}>
          {badge && <Text style={styles.cardBadge}>{badge}</Text>}
          <MaterialIcons
            name={isExpanded ? 'expand-less' : 'expand-more'}
            size={24}
            color={colors.textSecondary}
          />
        </View>
      </Pressable>
      {isExpanded && <View style={styles.cardContent}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 280,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    opacity: 0.7,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemName: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  userGoal: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  card: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardHighlight: {
    borderColor: colors.danger,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  cardBadge: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
    backgroundColor: colors.primary + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  cardContent: {
    padding: spacing.md,
    paddingTop: 0,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
    width: 120,
  },
  infoValue: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  listSection: {
    marginTop: spacing.sm,
  },
  listTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  listItem: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
    lineHeight: 20,
  },
  constraintItem: {
    padding: spacing.md,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  constraintType: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.warning,
    marginBottom: spacing.xs,
  },
  constraintDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  constraintImpact: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  summaryText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  explanation: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
  },
  explanationText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  safetyItem: {
    fontSize: typography.sizes.sm,
    color: colors.text,
    marginLeft: spacing.sm,
    lineHeight: 22,
  },
  prohibitedSection: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.danger + '10',
    borderRadius: borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
  },
  prohibitedTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.danger,
    marginBottom: spacing.sm,
  },
  prohibitedItem: {
    marginTop: spacing.sm,
  },
  prohibitedChems: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  prohibitedReason: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
  },
  prohibitedConsequence: {
    fontSize: typography.sizes.sm,
    color: colors.danger,
    fontWeight: typography.weights.medium,
    marginTop: spacing.xs,
  },
  stepsList: {
    gap: spacing.md,
  },
  stepItem: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.background,
  },
  stepText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
    paddingTop: 4,
  },
  expertStep: {
    padding: spacing.md,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    gap: spacing.sm,
  },
  stepHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  stepAction: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    lineHeight: 22,
  },
  stepDetails: {
    flexDirection: 'row',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  detailValue: {
    fontSize: typography.sizes.xs,
    color: colors.text,
    fontWeight: typography.weights.medium,
  },
  stepTechnique: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  checkpoint: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  checkpointText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.success,
  },
  dontItem: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.danger + '10',
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  dontText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
    lineHeight: 20,
  },
  toolsList: {
    gap: spacing.md,
  },
  toolItem: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  toolContent: {
    flex: 1,
  },
  toolName: {
    fontSize: typography.sizes.md,
    color: colors.text,
  },
  requiredTag: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  toolAlternatives: {
    fontSize: typography.sizes.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  costContent: {
    gap: spacing.sm,
  },
  costItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  costItemName: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  costItemPrice: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  diyTip: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.warning + '10',
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  diyText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  alternativeItem: {
    padding: spacing.md,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    marginBottom: spacing.sm,
  },
  alternativeTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  alternativeDesc: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  alternativeSavings: {
    fontSize: typography.sizes.sm,
    color: colors.success,
    fontWeight: typography.weights.medium,
  },
  tipItem: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  tipText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  proItem: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  proText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  bottomSpacer: {
    height: 100,
  },
  bottomAction: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  guidedModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  guidedModeText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
  newScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  newScanButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  newScanText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
  newScanTextSecondary: {
    color: colors.primary,
  },
  buttonPressed: {
    opacity: 0.7,
  },
  saveDialog: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  saveDialogContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  saveDialogTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  saveDialogInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  saveDialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
  },
  dialogButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  dialogButtonPrimary: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
  },
  dialogButtonText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  dialogButtonTextPrimary: {
    fontSize: typography.sizes.md,
    color: colors.background,
    fontWeight: typography.weights.semibold,
  },
  protocolId: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontFamily: 'monospace',
    marginTop: spacing.xs,
  },
  scrollViewBlocked: {
    opacity: 0.3,
  },
  gateOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  gateCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 500,
    alignItems: 'center',
    gap: spacing.md,
  },
  gateTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.text,
    textAlign: 'center',
  },
  gateMessage: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  gateBlocksSection: {
    width: '100%',
    padding: spacing.md,
    backgroundColor: colors.danger + '20',
    borderRadius: borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.danger,
    gap: spacing.sm,
  },
  gateBlockText: {
    fontSize: typography.sizes.sm,
    color: colors.danger,
    fontWeight: typography.weights.semibold,
  },
  gateWarningsSection: {
    width: '100%',
    padding: spacing.md,
    backgroundColor: colors.warning + '20',
    borderRadius: borderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
    gap: spacing.sm,
  },
  gateWarningText: {
    fontSize: typography.sizes.sm,
    color: colors.text,
  },
  gateSpotTest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.info + '20',
    borderRadius: borderRadius.sm,
    width: '100%',
  },
  gateSpotTestText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text,
    fontWeight: typography.weights.medium,
  },
  gateButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
    width: '100%',
  },
  gateButtonPrimary: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  gateButtonSecondary: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  gateButtonPrimaryText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.background,
  },
  gateButtonSecondaryText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
});
