import { getSupabaseClient } from '@/template';
import * as FileSystem from 'expo-file-system';

// Detection-only response from Edge Function
export interface DetectionResponse {
  item_type: string;
  material: string;
  mess_type: string;
  severity: 1 | 2 | 3 | 4 | 5;
  confidence: number;
  protocol_id: string;
  summary: string;
  needs_clarification?: boolean;
  clarifying_questions?: string[];
}

export interface CleaningRecommendation {
  id: string;
  protocol_id: string; // "K001", "R002", "M003" etc.
  version: string; // "1.0.0" - Semantic versioning (major.minor.patch)
  title: string; // "Marble Countertop - Wine Stain Removal"
  itemIdentified: string;
  confidence: number;
  category: 'household' | 'vehicle' | 'outdoor' | 'appliance' | 'fabric' | 'electronics' | 'food-contact' | 'other';
  
  // Detection metadata
  detectionSummary?: string;
  needsClarification?: boolean;
  clarifyingQuestions?: string[];
  
  // Protocol metadata
  severity_range_supported: [number, number]; // [1, 3] = handles light to moderate
  household_safe: boolean; // Can be used by homeowners without special training
  pro_required: boolean; // Requires professional or premium subscription
  
  // Deep Analysis
  materialAnalysis: MaterialAnalysis;
  contaminantAnalysis: ContaminantAnalysis;
  constraints: Constraint[];
  userGoal: string;
  
  // Chemistry & Science
  cleaningChemistry: CleaningChemistry;
  
  // Structured Plan
  risk: {
    damage_risk: 'low' | 'medium' | 'high';
    chemical_risk: 'low' | 'medium' | 'high';
    spot_test_required: boolean;
  };
  supplies: {
    required: string[];
    optional: string[];
    substitutions: Record<string, string[]>; // "bleach": ["oxygen bleach", "hydrogen peroxide"]
  };
  avoid: {
    avoid_chemicals: string[];
    avoid_methods: string[];
  };
  escalation: {
    retry_limit: number; // How many attempts before escalation
    escalation_protocol_reference?: string; // "PRO_MARBLE_001"
  };
  confidence_handling: {
    confidence_threshold: number; // 0.70
    clarifying_questions: string[];
    safe_fallback_protocol_reference?: string; // "SAFE_001"
  };
  safetyProtocol: SafetyProtocol;
  quickSummary: string;
  detailedSteps: DetailedStep[];
  tools: Tool[];
  estimatedCost: CostEstimate;
  whyItWorks: string;
  whatNotToDo: string[];
  finishProtect: FinishProtection;
  maintenanceSchedule: MaintenanceSchedule;
  whenToCallPro: string[];
  
  // Additional
  dangerLevel: 'low' | 'medium' | 'high' | 'extreme';
  warnings: string[];
  tips: string[];
  alternatives: Alternative[];
  standardsReferences?: string[];
  needsMoreAngles?: boolean;
  suggestedAngles?: string[];
  
  // Before/After Photos
  beforeImageUri?: string;
  afterImageUri?: string;
}

export interface MaterialAnalysis {
  primaryMaterial: string;
  finish: string;
  hardness: 'soft' | 'medium' | 'hard' | 'very-hard';
  porosity: 'non-porous' | 'semi-porous' | 'porous';
  heatTolerance: string;
  chemicalSensitivity: string[];
  specialProperties?: string[];
}

export interface ContaminantAnalysis {
  type: string;
  severity: 'light' | 'moderate' | 'heavy' | 'severe';
  age: 'fresh' | 'recent' | 'old' | 'unknown';
  characteristics: string[];
  rootCause?: string;
}

export interface Constraint {
  type: 'food-contact' | 'heat-sensitive' | 'chemical-restricted' | 'ventilation-limited' | 'pet-safe' | 'child-safe' | 'time-limited' | 'tool-limited' | 'water-restricted';
  description: string;
  impact: string;
}

export interface CleaningChemistry {
  primaryMechanism: string;
  phLevel: string;
  activeIngredients: string[];
  reactionExplanation: string;
  temperatureRole?: string;
  dwellTime: string;
}

export interface SafetyProtocol {
  requiredPPE: string[];
  ventilationRequirements: string;
  prohibitedMixing: ProhibitedMix[];
  emergencyProcedures: string[];
  lockoutTagout?: string;
  thresholdLimits?: string[];
}

export interface ProhibitedMix {
  never: string[];
  reason: string;
  consequence: string;
}

export interface DetailedStep {
  step_number: number;
  instruction: string;
  dwell_time_seconds?: number; // Optional dwell/wait time
  caution_note?: string; // Optional safety reminder for this step
  // Legacy fields for backward compatibility
  number?: number;
  action?: string;
  temperature?: string;
  timing?: string;
  technique?: string;
  checkPoint?: string;
}

export interface FinishProtection {
  finalRinse?: string;
  drying: string;
  sealing?: string;
  protection?: string;
  curingTime?: string;
}

export interface MaintenanceSchedule {
  daily?: string;
  weekly?: string;
  monthly?: string;
  quarterly?: string;
  annual?: string;
  preventiveTips: string[];
}

export interface Tool {
  name: string;
  required: boolean;
  alternatives?: string[];
}

export interface CostEstimate {
  min: number;
  max: number;
  breakdown: { item: string; cost: string }[];
  diyOption?: string;
}

export interface Alternative {
  title: string;
  description: string;
  costSavings?: string;
}

export interface SavedRecipe {
  id: string;
  name: string;
  imageUri: string;
  recommendation: CleaningRecommendation;
  savedAt: number;
  lastUsed?: number;
  notes?: string;
}

// Detection-only API (returns protocol_id)
export async function detectImage(imageUri: string, mode?: string): Promise<DetectionResponse> {
  try {
    // Convert image to base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    const imageBase64 = `data:image/jpeg;base64,${base64}`;

    // Call Edge Function for detection only
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('analyze-cleaning', {
      body: { 
        imageBase64, 
        mode: mode || 'home',
        confidenceThreshold: 0.70,
      }
    });

    if (error) {
      console.error('Detection Edge function error:', error);
      throw new Error(error.message || 'Detection failed');
    }

    if (!data) {
      throw new Error('No detection data returned');
    }

    return data as DetectionResponse;
  } catch (error) {
    console.error('Detection error:', error);
    throw error;
  }
}

// Get full protocol from protocol library
export async function getProtocol(protocolId: string) {
  // This is imported from protocolLibrary service
  // Re-exported here for convenience
  const { getProtocol: getProtocolFromLibrary } = await import('@/services/protocolLibrary');
  return getProtocolFromLibrary(protocolId);
}

// Legacy function for backward compatibility
// DO NOT USE - Use detectImage() + getProtocol() instead
export async function analyzeImage(imageUri: string, userMode?: string): Promise<CleaningRecommendation> {
  try {
    // Convert image to base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    const imageBase64 = `data:image/jpeg;base64,${base64}`;

    // Call Edge Function for AI analysis
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.functions.invoke('analyze-cleaning', {
      body: { imageBase64, userMode: userMode || 'home' }
    });

    if (error) {
      console.error('Edge function error:', error);
      throw new Error(error.message || 'AI analysis failed');
    }

    if (!data) {
      throw new Error('No analysis data returned');
    }

    return data as CleaningRecommendation;
  } catch (error) {
    console.error('Analysis error:', error);
    throw error;
  }
}

export async function requestMoreAngles(previousAnalysis: CleaningRecommendation): Promise<string[]> {
  return [
    'Close-up of the affected area',
    'Side angle showing depth/texture',
    'Wider shot showing surrounding context',
    'Label or brand marking if visible',
  ];
}
