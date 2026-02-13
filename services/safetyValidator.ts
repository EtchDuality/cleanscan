export interface ValidationResult {
  isAllowed: boolean;
  warnings: string[];
  blocks: string[];
  clarifyingQuestions: string[];
  fallbackProtocol?: string;
  requiresConfirmation: boolean;
  spotTestRequired: boolean;
}

export interface ConfidenceValidation {
  passed: boolean;
  confidence: number;
  threshold: number;
  requiresUserConfirmation: boolean;
  fallbackProtocolId?: string;
  message: string;
}

export class SafetyValidator {
  private readonly CONFIDENCE_THRESHOLD = 0.70;
  private readonly DANGEROUS_MATERIALS = ['asbestos', 'lead paint', 'mercury', 'radioactive'];
  
  // Prohibited chemical combinations (from chemicalSafety.ts)
  private readonly PROHIBITED_COMBOS = [
    { chemicals: ['bleach', 'ammonia'], severity: 'extreme', reason: 'Creates deadly chloramine gas' },
    { chemicals: ['bleach', 'vinegar'], severity: 'extreme', reason: 'Creates toxic chlorine gas' },
    { chemicals: ['bleach', 'acid'], severity: 'extreme', reason: 'Creates chlorine gas' },
    { chemicals: ['bleach', 'alcohol'], severity: 'high', reason: 'Creates chloroform' },
    { chemicals: ['ammonia', 'acid'], severity: 'high', reason: 'Creates toxic fumes' },
    { chemicals: ['hydrogen peroxide', 'vinegar'], severity: 'high', reason: 'Creates corrosive peracetic acid' },
  ];

  // Materials requiring spot tests before chemical application
  private readonly SPOT_TEST_MATERIALS = [
    'marble', 'granite', 'limestone', 'travertine', 'natural stone',
    'silk', 'wool', 'leather', 'suede',
    'antique wood', 'painted surface', 'vinyl', 'laminate',
    'electronics', 'screen', 'display',
  ];

  /**
   * Validate confidence level and determine if user confirmation is needed
   */
  validateConfidence(
    confidence: number,
    protocolId: string,
    fallbackProtocolId?: string
  ): ConfidenceValidation {
    const passed = confidence >= this.CONFIDENCE_THRESHOLD;
    
    if (passed) {
      return {
        passed: true,
        confidence,
        threshold: this.CONFIDENCE_THRESHOLD,
        requiresUserConfirmation: false,
        message: `High confidence (${Math.round(confidence * 100)}%) - proceeding with recommended protocol`,
      };
    }

    return {
      passed: false,
      confidence,
      threshold: this.CONFIDENCE_THRESHOLD,
      requiresUserConfirmation: true,
      fallbackProtocolId: fallbackProtocolId || 'SAFE_001',
      message: `Low confidence (${Math.round(confidence * 100)}%). We recommend a safer general-purpose method, or you can proceed at your own risk.`,
    };
  }

  /**
   * Check if material + chemical combination is safe
   */
  validateMaterialChemical(material: string, chemicals: string[]): ValidationResult {
    const warnings: string[] = [];
    const blocks: string[] = [];
    const clarifyingQuestions: string[] = [];
    let spotTestRequired = false;

    // Check for dangerous materials
    const lowerMaterial = material.toLowerCase();
    for (const dangerous of this.DANGEROUS_MATERIALS) {
      if (lowerMaterial.includes(dangerous)) {
        blocks.push(`STOP: ${material} may contain hazardous ${dangerous}. Professional assessment required.`);
        return {
          isAllowed: false,
          warnings,
          blocks,
          clarifyingQuestions: [`Have you confirmed this is NOT ${dangerous}?`],
          requiresConfirmation: true,
          spotTestRequired: false,
        };
      }
    }

    // Check if spot test is required
    for (const testMaterial of this.SPOT_TEST_MATERIALS) {
      if (lowerMaterial.includes(testMaterial)) {
        spotTestRequired = true;
        warnings.push(`SPOT TEST REQUIRED: ${material} may react unpredictably. Test in hidden area first.`);
        break;
      }
    }

    // Check for acid on stone
    if (lowerMaterial.includes('stone') || lowerMaterial.includes('marble') || lowerMaterial.includes('granite')) {
      const hasAcid = chemicals.some(c => 
        c.toLowerCase().includes('acid') || 
        c.toLowerCase().includes('vinegar') || 
        c.toLowerCase().includes('lemon')
      );
      if (hasAcid) {
        blocks.push('DANGER: Acids will etch and damage natural stone surfaces permanently.');
        return {
          isAllowed: false,
          warnings,
          blocks,
          clarifyingQuestions: ['Is this truly natural stone, or is it engineered/laminate?'],
          fallbackProtocol: 'STONE_001',
          requiresConfirmation: true,
          spotTestRequired: false,
        };
      }
    }

    // Check for bleach on colors
    if (lowerMaterial.includes('fabric') || lowerMaterial.includes('carpet') || lowerMaterial.includes('upholstery')) {
      const hasBleach = chemicals.some(c => c.toLowerCase().includes('bleach'));
      if (hasBleach) {
        warnings.push('WARNING: Bleach will permanently discolor colored fabrics. Only use on white materials.');
        spotTestRequired = true;
      }
    }

    return {
      isAllowed: true,
      warnings,
      blocks,
      clarifyingQuestions,
      requiresConfirmation: warnings.length > 0 || spotTestRequired,
      spotTestRequired,
    };
  }

  /**
   * Check for unsafe chemical mixing
   */
  blockUnsafeMixing(chemicals: string[]): ValidationResult {
    const warnings: string[] = [];
    const blocks: string[] = [];
    
    if (chemicals.length < 2) {
      return {
        isAllowed: true,
        warnings: [],
        blocks: [],
        clarifyingQuestions: [],
        requiresConfirmation: false,
        spotTestRequired: false,
      };
    }

    // Normalize chemical names for comparison
    const normalizedChemicals = chemicals.map(c => c.toLowerCase());

    // Check each prohibited combination
    for (const combo of this.PROHIBITED_COMBOS) {
      const hasAllChemicals = combo.chemicals.every(prohibitedChem =>
        normalizedChemicals.some(userChem => userChem.includes(prohibitedChem))
      );

      if (hasAllChemicals) {
        const chemNames = combo.chemicals.join(' + ');
        if (combo.severity === 'extreme') {
          blocks.push(`⛔ NEVER MIX: ${chemNames} - ${combo.reason}`);
        } else {
          warnings.push(`⚠️ DANGER: ${chemNames} - ${combo.reason}`);
        }
      }
    }

    return {
      isAllowed: blocks.length === 0,
      warnings,
      blocks,
      clarifyingQuestions: blocks.length > 0 
        ? ['Are you certain you want to proceed despite this deadly chemical combination?']
        : [],
      requiresConfirmation: warnings.length > 0 || blocks.length > 0,
      spotTestRequired: false,
    };
  }

  /**
   * Force spot test requirement for sensitive materials
   */
  requireSpotTest(material: string): boolean {
    const lowerMaterial = material.toLowerCase();
    return this.SPOT_TEST_MATERIALS.some(testMat => lowerMaterial.includes(testMat));
  }

  /**
   * Add mandatory warnings to protocol
   */
  addWarnings(
    material: string,
    chemicals: string[],
    dangerLevel: 'low' | 'medium' | 'high' | 'extreme'
  ): string[] {
    const warnings: string[] = [];

    // High danger level always requires warning
    if (dangerLevel === 'high' || dangerLevel === 'extreme') {
      warnings.push('⚠️ HIGH RISK PROCEDURE: Follow all safety instructions carefully. Wear proper PPE.');
    }

    // Ventilation warnings
    const needsVentilation = chemicals.some(c => {
      const lower = c.toLowerCase();
      return lower.includes('bleach') || 
             lower.includes('ammonia') || 
             lower.includes('solvent') ||
             lower.includes('acid');
    });
    if (needsVentilation) {
      warnings.push('🌬️ VENTILATION REQUIRED: Open windows and doors. Use exhaust fans. Avoid breathing fumes.');
    }

    // PPE warnings
    const needsGloves = chemicals.some(c => {
      const lower = c.toLowerCase();
      return lower.includes('bleach') || 
             lower.includes('acid') || 
             lower.includes('alkaline') ||
             lower.includes('solvent');
    });
    if (needsGloves) {
      warnings.push('🧤 WEAR GLOVES: Chemical-resistant gloves required. Avoid skin contact.');
    }

    // Eye protection
    if (dangerLevel === 'high' || dangerLevel === 'extreme') {
      warnings.push('🥽 EYE PROTECTION: Safety glasses or goggles required. Risk of splashing.');
    }

    return warnings;
  }

  /**
   * Complete validation of a cleaning protocol before execution
   */
  validateProtocol(protocol: {
    material: string;
    chemicals: string[];
    confidence: number;
    dangerLevel: 'low' | 'medium' | 'high' | 'extreme';
    protocol_id: string;
    fallback_protocol_id?: string;
  }): ValidationResult {
    // Step 1: Validate confidence
    const confidenceCheck = this.validateConfidence(
      protocol.confidence,
      protocol.protocol_id,
      protocol.fallback_protocol_id
    );

    // Step 2: Validate material + chemical compatibility
    const materialCheck = this.validateMaterialChemical(
      protocol.material,
      protocol.chemicals
    );

    // Step 3: Check for unsafe mixing
    const mixingCheck = this.blockUnsafeMixing(protocol.chemicals);

    // Step 4: Spot test requirement
    const spotTestRequired = this.requireSpotTest(protocol.material);

    // Step 5: Mandatory warnings
    const mandatoryWarnings = this.addWarnings(
      protocol.material,
      protocol.chemicals,
      protocol.dangerLevel
    );

    // Combine all validation results
    const allWarnings = [
      ...mandatoryWarnings,
      ...materialCheck.warnings,
      ...mixingCheck.warnings,
    ];

    if (!confidenceCheck.passed) {
      allWarnings.unshift(confidenceCheck.message);
    }

    const allBlocks = [
      ...materialCheck.blocks,
      ...mixingCheck.blocks,
    ];

    const allQuestions = [
      ...materialCheck.clarifyingQuestions,
      ...mixingCheck.clarifyingQuestions,
    ];

    const isAllowed = materialCheck.isAllowed && mixingCheck.isAllowed;

    return {
      isAllowed,
      warnings: allWarnings,
      blocks: allBlocks,
      clarifyingQuestions: allQuestions,
      fallbackProtocol: !confidenceCheck.passed 
        ? confidenceCheck.fallbackProtocolId 
        : materialCheck.fallbackProtocol,
      requiresConfirmation: 
        !confidenceCheck.passed || 
        materialCheck.requiresConfirmation || 
        mixingCheck.requiresConfirmation ||
        spotTestRequired,
      spotTestRequired,
    };
  }
}

// Export singleton instance
export const safetyValidator = new SafetyValidator();
