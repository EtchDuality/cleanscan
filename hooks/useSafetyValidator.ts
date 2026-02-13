import { useMemo } from 'react';
import { SafetyValidator, ValidationResult } from '@/services/safetyValidator';

export function useSafetyValidator() {
  const validator = useMemo(() => new SafetyValidator(), []);

  const validateProtocol = (protocol: {
    material: string;
    chemicals: string[];
    confidence: number;
    dangerLevel: 'low' | 'medium' | 'high' | 'extreme';
    protocol_id: string;
    fallback_protocol_id?: string;
  }): ValidationResult => {
    return validator.validateProtocol(protocol);
  };

  const validateConfidence = (
    confidence: number,
    protocolId: string,
    fallbackProtocolId?: string
  ) => {
    return validator.validateConfidence(confidence, protocolId, fallbackProtocolId);
  };

  const validateMaterialChemical = (material: string, chemicals: string[]) => {
    return validator.validateMaterialChemical(material, chemicals);
  };

  const blockUnsafeMixing = (chemicals: string[]) => {
    return validator.blockUnsafeMixing(chemicals);
  };

  const requireSpotTest = (material: string) => {
    return validator.requireSpotTest(material);
  };

  const addWarnings = (
    material: string,
    chemicals: string[],
    dangerLevel: 'low' | 'medium' | 'high' | 'extreme'
  ) => {
    return validator.addWarnings(material, chemicals, dangerLevel);
  };

  return {
    validateProtocol,
    validateConfidence,
    validateMaterialChemical,
    blockUnsafeMixing,
    requireSpotTest,
    addWarnings,
  };
}
