import { useState } from 'react';
import { detectImage, getProtocol, CleaningRecommendation, DetectionResponse } from '@/services/cleaningAnalysis';
import { getProtocol as getProtocolFromLibrary, getFallbackProtocol } from '@/services/protocolLibrary';
import { analytics } from '@/services/analytics';

export function useCleaningAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CleaningRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = async (imageUri: string, userMode?: string) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    analytics.trackEvent('scan_started', { mode: userMode });

    try {
      // Step 1: Detect item, material, mess (returns protocol_id only)
      const detection: DetectionResponse = await detectImage(imageUri, userMode);
      
      // Step 2: Retrieve full protocol from library using protocol_id
      let protocol = await getProtocolFromLibrary(detection.protocol_id);
      
      if (!protocol) {
        // SAFE FALLBACK: Protocol missing → load SAFE_001
        console.warn(`[Safety Fallback] Protocol ${detection.protocol_id} not found, loading SAFE_001`);
        analytics.trackEvent('protocol_loaded', { 
          protocol_id: detection.protocol_id,
          fallback: 'SAFE_001',
          reason: 'protocol_not_found'
        });
        protocol = getFallbackProtocol();
      }
      
      // Step 3: Combine detection + protocol into full recommendation
      const recommendation: CleaningRecommendation = {
        id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        protocol_id: protocol.protocol_id,
        title: protocol.title,
        itemIdentified: detection.item_type,
        confidence: detection.confidence,
        category: userMode || 'home',
        
        // Detection metadata
        detectionSummary: detection.summary,
        needsClarification: detection.needs_clarification,
        clarifyingQuestions: detection.clarifying_questions,
        
        // Protocol metadata
        severity_range_supported: protocol.severity_range_supported,
        household_safe: protocol.household_safe,
        pro_required: protocol.pro_required,
        
        materialAnalysis: {
          primaryMaterial: detection.material,
          finish: 'Unknown',
          hardness: 'medium',
          porosity: 'semi-porous',
          heatTolerance: 'Moderate',
          chemicalSensitivity: protocol.avoid.avoid_chemicals,
        },
        
        contaminantAnalysis: {
          type: detection.mess_type,
          severity: getSeverityLabel(detection.severity),
          age: 'unknown',
          characteristics: [],
        },
        
        constraints: [],
        userGoal: `Clean ${detection.item_type}`,
        
        // Core protocol structure
        risk: protocol.risk,
        supplies: protocol.supplies,
        avoid: protocol.avoid,
        escalation: protocol.escalation,
        confidence_handling: protocol.confidence_handling,
        
        cleaningChemistry: {
          primaryMechanism: 'See detailed steps',
          phLevel: 'Neutral',
          activeIngredients: protocol.supplies.required,
          reactionExplanation: 'Follow protocol steps',
          dwellTime: protocol.steps.find(s => s.dwell_time_seconds)?.dwell_time_seconds?.toString() || 'Varies',
        },
        
        safetyProtocol: {
          requiredPPE: ['Gloves'],
          ventilationRequirements: protocol.risk.chemical_risk === 'high' ? 'Good ventilation required' : 'Normal ventilation',
          prohibitedMixing: protocol.avoid.avoid_chemicals,
          emergencyProcedures: [],
        },
        
        quickSummary: detection.summary,
        detailedSteps: protocol.steps,
        
        tools: protocol.supplies.required.map(item => ({
          name: item,
          required: true,
        })),
        
        estimatedCost: {
          min: 5,
          max: 20,
          breakdown: [{ item: 'Cleaning supplies', cost: '$5-20' }],
        },
        
        whyItWorks: protocol.title,
        whatNotToDo: protocol.avoid.avoid_methods,
        
        finishProtect: {
          drying: 'Air dry thoroughly',
          protection: 'Follow maintenance schedule',
        },
        
        maintenanceSchedule: {
          preventiveTips: ['Regular cleaning prevents buildup'],
        },
        
        whenToCallPro: [
          `If ${protocol.escalation.retry_limit} attempts fail`,
          protocol.escalation.escalation_protocol_reference ? `Try protocol ${protocol.escalation.escalation_protocol_reference}` : 'If damage is severe',
        ],
        
        dangerLevel: protocol.risk.chemical_risk,
        warnings: protocol.risk.spot_test_required ? ['Spot test required before full application'] : [],
        tips: protocol.supplies.optional,
        alternatives: Object.entries(protocol.supplies.substitutions).map(([item, subs]) => 
          `Instead of ${item}, use: ${subs.join(' or ')}`
        ),
      };
      
      setResult(recommendation);
      analytics.trackEvent('scan_completed', {
        protocol_id: recommendation.protocol_id,
        confidence: recommendation.confidence,
        item_type: recommendation.itemIdentified,
      });
      return recommendation;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Analysis failed';
      setError(message);
      analytics.trackEvent('scan_failed', { error: message });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadProtocolFromDetection = async (detection: DetectionResponse) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Retrieve full protocol from library
      let protocol = await getProtocolFromLibrary(detection.protocol_id);
      
      if (!protocol) {
        // SAFE FALLBACK
        console.warn(`[Safety Fallback] Protocol ${detection.protocol_id} not found, loading SAFE_001`);
        analytics.trackEvent('protocol_loaded', { 
          protocol_id: detection.protocol_id,
          fallback: 'SAFE_001',
          reason: 'protocol_not_found'
        });
        protocol = getFallbackProtocol();
      }
      
      // Build full recommendation object (same logic as analyze)
      const recommendation: CleaningRecommendation = {
        id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        protocol_id: protocol.protocol_id,
        title: protocol.title,
        itemIdentified: detection.item_type,
        confidence: detection.confidence,
        category: 'test',
        detectionSummary: detection.summary,
        needsClarification: detection.needs_clarification,
        clarifyingQuestions: detection.clarifying_questions,
        severity_range_supported: protocol.severity_range_supported,
        household_safe: protocol.household_safe,
        pro_required: protocol.pro_required,
        materialAnalysis: {
          primaryMaterial: detection.material,
          finish: 'Unknown',
          hardness: 'medium',
          porosity: 'semi-porous',
          heatTolerance: 'Moderate',
          chemicalSensitivity: protocol.avoid.avoid_chemicals,
        },
        contaminantAnalysis: {
          type: detection.mess_type,
          severity: getSeverityLabel(detection.severity),
          age: 'unknown',
          characteristics: [],
        },
        constraints: [],
        userGoal: `Clean ${detection.item_type}`,
        risk: protocol.risk,
        supplies: protocol.supplies,
        avoid: protocol.avoid,
        escalation: protocol.escalation,
        confidence_handling: protocol.confidence_handling,
        cleaningChemistry: {
          primaryMechanism: 'See detailed steps',
          phLevel: 'Neutral',
          activeIngredients: protocol.supplies.required,
          reactionExplanation: 'Follow protocol steps',
          dwellTime: protocol.steps.find(s => s.dwell_time_seconds)?.dwell_time_seconds?.toString() || 'Varies',
        },
        safetyProtocol: {
          requiredPPE: ['Gloves'],
          ventilationRequirements: protocol.risk.chemical_risk === 'high' ? 'Good ventilation required' : 'Normal ventilation',
          prohibitedMixing: protocol.avoid.avoid_chemicals.map(chem => ({
            never: [chem, 'Other chemicals'],
            reason: 'May cause hazardous reaction',
            consequence: 'Toxic fumes or burns',
          })),
          emergencyProcedures: [],
        },
        quickSummary: detection.summary,
        detailedSteps: protocol.steps.map(s => ({
          number: s.step_number,
          action: s.instruction,
          timing: s.dwell_time_seconds ? `${s.dwell_time_seconds}s` : 'As needed',
          technique: s.caution_note || 'Standard technique',
          checkPoint: 'Verify progress before continuing',
        })),
        tools: protocol.supplies.required.map(item => ({
          name: item,
          required: true,
        })),
        estimatedCost: {
          min: 5,
          max: 20,
          breakdown: [{ item: 'Cleaning supplies', cost: '$5-20' }],
        },
        whyItWorks: protocol.title,
        whatNotToDo: protocol.avoid.avoid_methods,
        finishProtect: {
          drying: 'Air dry thoroughly',
          protection: 'Follow maintenance schedule',
        },
        maintenanceSchedule: {
          preventiveTips: ['Regular cleaning prevents buildup'],
        },
        whenToCallPro: [
          `If ${protocol.escalation.retry_limit} attempts fail`,
          protocol.escalation.escalation_protocol_reference ? `Try protocol ${protocol.escalation.escalation_protocol_reference}` : 'If damage is severe',
        ],
        dangerLevel: protocol.risk.chemical_risk,
        warnings: protocol.risk.spot_test_required ? ['Spot test required before full application'] : [],
        tips: protocol.supplies.optional,
        alternatives: Object.entries(protocol.supplies.substitutions).map(([item, subs]) => ({
          title: `Instead of ${item}`,
          description: `Use: ${subs.join(' or ')}`,
        })),
      };
      
      setResult(recommendation);
      analytics.trackEvent('protocol_loaded', {
        protocol_id: recommendation.protocol_id,
        confidence: recommendation.confidence,
      });
      return recommendation;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Protocol loading failed';
      setError(message);
      analytics.trackEvent('scan_failed', { error: message });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  return {
    isAnalyzing,
    result,
    error,
    analyze,
    loadProtocolFromDetection,
    reset,
    setResult,
    protocol: result,
    loading: isAnalyzing,
  };
}

function getSeverityLabel(severity: number): string {
  const labels: Record<number, string> = {
    1: 'light',
    2: 'moderate',
    3: 'heavy',
    4: 'severe',
    5: 'extreme',
  };
  return labels[severity] || 'moderate';
}
