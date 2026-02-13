import K001 from '@/protocols/K001.json';
import K002 from '@/protocols/K002.json';
import SAFE_001 from '@/protocols/SAFE_001.json';
import STONE_001 from '@/protocols/STONE_001.json';

export interface ProtocolStep {
  step_number: number;
  instruction: string;
  dwell_time_seconds?: number;
  caution_note?: string;
}

export interface StoredProtocol {
  protocol_id: string;
  title: string;
  item_type: string;
  material: string;
  mess_type: string;
  severity_range_supported: [number, number];
  household_safe: boolean;
  pro_required: boolean;
  risk: {
    damage_risk: 'low' | 'medium' | 'high';
    chemical_risk: 'low' | 'medium' | 'high';
    spot_test_required: boolean;
  };
  supplies: {
    required: string[];
    optional: string[];
    substitutions: Record<string, string[]>;
  };
  avoid: {
    avoid_chemicals: string[];
    avoid_methods: string[];
  };
  steps: ProtocolStep[];
  escalation: {
    retry_limit: number;
    escalation_protocol_reference?: string | null;
  };
  confidence_handling: {
    confidence_threshold: number;
    clarifying_questions: string[];
    safe_fallback_protocol_reference?: string | null;
  };
}

// Protocol library registry
const PROTOCOL_REGISTRY: Record<string, StoredProtocol> = {
  K001: K001 as StoredProtocol,
  K002: K002 as StoredProtocol,
  SAFE_001: SAFE_001 as StoredProtocol,
  STONE_001: STONE_001 as StoredProtocol,
};

/**
 * Retrieve a protocol by ID
 */
export function getProtocol(protocolId: string): StoredProtocol | null {
  return PROTOCOL_REGISTRY[protocolId] || null;
}

/**
 * Get fallback protocol for low confidence scenarios
 */
export function getFallbackProtocol(): StoredProtocol {
  return SAFE_001 as StoredProtocol;
}

/**
 * Get stone-safe protocol for natural stone surfaces
 */
export function getStoneSafeProtocol(): StoredProtocol {
  return STONE_001 as StoredProtocol;
}

/**
 * List all available protocols
 */
export function listProtocols(): StoredProtocol[] {
  return Object.values(PROTOCOL_REGISTRY);
}

/**
 * Check if protocol exists
 */
export function hasProtocol(protocolId: string): boolean {
  return protocolId in PROTOCOL_REGISTRY;
}
