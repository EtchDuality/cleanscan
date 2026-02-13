export interface Chemical {
  id: string;
  name: string;
  commonNames: string[];
  category: 'acid' | 'alkali' | 'oxidizer' | 'solvent' | 'disinfectant' | 'detergent' | 'abrasive' | 'other';
  phLevel?: string;
  hazards: string[];
  uses: string[];
}

export interface Incompatibility {
  chemicals: string[]; // Chemical IDs that should never mix
  reason: string;
  consequence: string;
  severity: 'extreme' | 'high' | 'medium';
  alternatives: Alternative[];
}

export interface Alternative {
  title: string;
  description: string;
  saferOption: string;
}

export interface CompatibilityResult {
  isCompatible: boolean;
  severity: 'safe' | 'caution' | 'warning' | 'danger' | 'extreme';
  message: string;
  details?: string;
  incompatibilities?: Incompatibility[];
  safeMixingInstructions?: string[];
}

// Chemical Database - Common household chemicals
export const CHEMICALS: Chemical[] = [
  {
    id: 'bleach',
    name: 'Bleach (Sodium Hypochlorite)',
    commonNames: ['Chlorine bleach', 'Clorox', 'Sodium hypochlorite'],
    category: 'disinfectant',
    phLevel: '11-13 (alkaline)',
    hazards: ['Corrosive', 'Toxic fumes when mixed', 'Skin/eye irritant'],
    uses: ['Disinfecting', 'Whitening', 'Mold removal', 'Sanitizing']
  },
  {
    id: 'ammonia',
    name: 'Ammonia',
    commonNames: ['Ammonium hydroxide', 'Window cleaner base'],
    category: 'alkali',
    phLevel: '11-12 (alkaline)',
    hazards: ['Toxic fumes', 'Respiratory irritant', 'Eye damage'],
    uses: ['Glass cleaning', 'Degreasing', 'Floor cleaning']
  },
  {
    id: 'vinegar',
    name: 'Vinegar (Acetic Acid)',
    commonNames: ['White vinegar', 'Acetic acid'],
    category: 'acid',
    phLevel: '2-3 (acidic)',
    hazards: ['Mild irritant', 'Can damage certain surfaces'],
    uses: ['Descaling', 'Deodorizing', 'Mild disinfectant', 'Glass cleaning']
  },
  {
    id: 'baking-soda',
    name: 'Baking Soda (Sodium Bicarbonate)',
    commonNames: ['Sodium bicarbonate', 'Bicarb'],
    category: 'alkali',
    phLevel: '8-9 (mildly alkaline)',
    hazards: ['Generally safe', 'Mild abrasive'],
    uses: ['Deodorizing', 'Scrubbing', 'Grease cutting', 'pH neutralizer']
  },
  {
    id: 'hydrogen-peroxide',
    name: 'Hydrogen Peroxide',
    commonNames: ['H2O2', 'Peroxide'],
    category: 'oxidizer',
    phLevel: '3-4 (slightly acidic)',
    hazards: ['Oxidizer', 'Skin bleaching', 'Eye irritant'],
    uses: ['Disinfecting', 'Stain removal', 'Whitening', 'Sanitizing']
  },
  {
    id: 'rubbing-alcohol',
    name: 'Rubbing Alcohol (Isopropanol)',
    commonNames: ['Isopropyl alcohol', 'IPA', '70% alcohol'],
    category: 'solvent',
    phLevel: 'Neutral',
    hazards: ['Flammable', 'Drying to skin', 'Eye irritant'],
    uses: ['Disinfecting', 'Degreasing', 'Quick drying cleaner']
  },
  {
    id: 'dish-soap',
    name: 'Dish Soap',
    commonNames: ['Dishwashing liquid', 'Dawn', 'Detergent'],
    category: 'detergent',
    phLevel: '7-8 (neutral to mildly alkaline)',
    hazards: ['Generally safe', 'Eye irritant in concentrated form'],
    uses: ['Degreasing', 'General cleaning', 'Emulsifying oils']
  },
  {
    id: 'toilet-cleaner',
    name: 'Toilet Bowl Cleaner (Hydrochloric Acid)',
    commonNames: ['Toilet cleaner', 'HCl cleaner', 'Muriatic acid'],
    category: 'acid',
    phLevel: '1-2 (highly acidic)',
    hazards: ['Highly corrosive', 'Toxic fumes', 'Severe burns'],
    uses: ['Removing hard water stains', 'Dissolving rust', 'Toilet cleaning']
  },
  {
    id: 'drain-cleaner',
    name: 'Drain Cleaner (Sodium Hydroxide)',
    commonNames: ['Lye', 'Caustic soda', 'Drano'],
    category: 'alkali',
    phLevel: '13-14 (extremely alkaline)',
    hazards: ['Extremely corrosive', 'Severe burns', 'Toxic fumes'],
    uses: ['Dissolving organic matter', 'Unclogging drains']
  },
  {
    id: 'pine-sol',
    name: 'Pine-Sol (Pine Oil)',
    commonNames: ['Pine cleaner', 'Pine oil cleaner'],
    category: 'detergent',
    phLevel: '10-11 (alkaline)',
    hazards: ['Moderate irritant', 'Toxic if ingested'],
    uses: ['Floor cleaning', 'Deodorizing', 'General cleaning']
  },
  {
    id: 'oxiclean',
    name: 'OxiClean (Sodium Percarbonate)',
    commonNames: ['Oxygen bleach', 'Color-safe bleach'],
    category: 'oxidizer',
    phLevel: '10-11 (alkaline)',
    hazards: ['Mild oxidizer', 'Eye/skin irritant'],
    uses: ['Stain removal', 'Whitening', 'Laundry booster']
  },
  {
    id: 'borax',
    name: 'Borax (Sodium Tetraborate)',
    commonNames: ['20 Mule Team Borax', 'Sodium borate'],
    category: 'alkali',
    phLevel: '9-10 (alkaline)',
    hazards: ['Moderate toxicity', 'Not for food surfaces'],
    uses: ['Laundry booster', 'Pest control', 'Cleaning booster']
  },
  {
    id: 'acetone',
    name: 'Acetone',
    commonNames: ['Nail polish remover', 'Paint thinner'],
    category: 'solvent',
    phLevel: 'Neutral',
    hazards: ['Highly flammable', 'Eye/skin irritant', 'Vapor hazard'],
    uses: ['Removing adhesives', 'Nail polish removal', 'Degreasing']
  },
  {
    id: 'windex',
    name: 'Windex (Ammonia-based)',
    commonNames: ['Glass cleaner', 'Window cleaner'],
    category: 'alkali',
    phLevel: '10-11 (alkaline)',
    hazards: ['Ammonia fumes', 'Eye irritant'],
    uses: ['Glass cleaning', 'Chrome cleaning', 'Streak-free cleaning']
  },
  {
    id: 'clr',
    name: 'CLR (Calcium Lime Rust Remover)',
    commonNames: ['Lime remover', 'Calcium remover'],
    category: 'acid',
    phLevel: '2-3 (acidic)',
    hazards: ['Corrosive', 'Skin/eye damage', 'Fume hazard'],
    uses: ['Removing mineral deposits', 'Descaling', 'Rust removal']
  }
];

// Incompatibility Rules - Based on OSHA and chemical safety standards
export const INCOMPATIBILITIES: Incompatibility[] = [
  {
    chemicals: ['bleach', 'ammonia'],
    reason: 'Creates toxic chloramine gas',
    consequence: 'DEADLY: Causes severe respiratory damage, chemical pneumonia, and death. Immediate evacuation required.',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Sequential Use',
        description: 'Use bleach, rinse thoroughly with water for 5 minutes, let dry completely (24 hours), then use ammonia-based cleaner',
        saferOption: 'Better: Use only one product and stick with it for that surface'
      },
      {
        title: 'Hydrogen Peroxide Alternative',
        description: 'Replace bleach with 3% hydrogen peroxide for disinfecting - safe to use with most cleaners',
        saferOption: 'Hydrogen peroxide + dish soap for disinfecting power'
      }
    ]
  },
  {
    chemicals: ['bleach', 'vinegar'],
    reason: 'Creates toxic chlorine gas',
    consequence: 'DEADLY: Produces chlorine gas causing severe lung damage, chemical burns, and potential death',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Sequential Application',
        description: 'Use vinegar first for descaling, rinse completely, let dry, then use diluted bleach if disinfection needed',
        saferOption: 'Wait at least 30 minutes and rinse between applications'
      },
      {
        title: 'Choose One Based on Task',
        description: 'Vinegar for mineral deposits and descaling, OR bleach for disinfection and mold - never both',
        saferOption: 'Hydrogen peroxide works for both tasks without mixing dangers'
      }
    ]
  },
  {
    chemicals: ['bleach', 'toilet-cleaner'],
    reason: 'Acid + bleach creates chlorine gas',
    consequence: 'DEADLY: Hydrochloric acid reacts with bleach to produce deadly chlorine gas',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Separate Cleaning Days',
        description: 'Use toilet bowl cleaner one day, flush multiple times, wait 24 hours before using bleach',
        saferOption: 'Stick to one product - toilet cleaner alone is sufficient for toilets'
      },
      {
        title: 'Safer Alternatives',
        description: 'Use baking soda + vinegar (applied separately) or oxygen bleach (OxiClean) instead',
        saferOption: 'Borax + vinegar is effective and safe for toilet cleaning'
      }
    ]
  },
  {
    chemicals: ['bleach', 'rubbing-alcohol'],
    reason: 'Creates chloroform and chloroacetone',
    consequence: 'DANGEROUS: Produces toxic chloroform (carcinogen) and chloroacetone (severe irritant)',
    severity: 'high',
    alternatives: [
      {
        title: 'Use Separately',
        description: 'Use alcohol for quick disinfection of electronics, use bleach only for porous surfaces',
        saferOption: 'Choose based on surface: alcohol for electronics, bleach for bathrooms'
      },
      {
        title: 'Hydrogen Peroxide Solution',
        description: 'Mix 1 part hydrogen peroxide + 1 part water for safe disinfecting on multiple surfaces',
        saferOption: 'Add a few drops of dish soap to boost cleaning power'
      }
    ]
  },
  {
    chemicals: ['bleach', 'windex'],
    reason: 'Ammonia in Windex reacts with bleach',
    consequence: 'DEADLY: Creates chloramine gas - same danger as bleach + ammonia',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Separate Applications',
        description: 'Use Windex for glass, bleach for disinfecting other surfaces. Never on the same surface.',
        saferOption: 'Vinegar + water (1:1) works great for glass without mixing risks'
      }
    ]
  },
  {
    chemicals: ['ammonia', 'vinegar'],
    reason: 'Neutralizes cleaning power',
    consequence: 'NOT DANGEROUS but completely ineffective - acid and base neutralize each other',
    severity: 'medium',
    alternatives: [
      {
        title: 'Use for Different Tasks',
        description: 'Ammonia for grease, vinegar for mineral deposits - pick the right tool for the job',
        saferOption: 'Mix baking soda + dish soap for all-purpose cleaning instead'
      }
    ]
  },
  {
    chemicals: ['hydrogen-peroxide', 'vinegar'],
    reason: 'Creates peracetic acid',
    consequence: 'CORROSIVE: Forms peracetic acid - highly corrosive to skin, eyes, and respiratory system',
    severity: 'high',
    alternatives: [
      {
        title: 'Sequential Application (Safe Method)',
        description: 'Spray vinegar, wait 5 minutes, wipe. Then spray hydrogen peroxide, wait 5 minutes, wipe. Never mix in same bottle.',
        saferOption: 'This two-step method is actually MORE effective than mixing and is safe'
      },
      {
        title: 'Pre-mixed Alternative',
        description: 'Use store-bought products designed with stabilizers if you want both ingredients',
        saferOption: 'Or use hydrogen peroxide alone - effective for most tasks'
      }
    ]
  },
  {
    chemicals: ['drain-cleaner', 'vinegar'],
    reason: 'Violent exothermic reaction',
    consequence: 'EXPLOSIVE: Sodium hydroxide + acid creates violent heat and splattering of corrosive liquid',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Mechanical Methods First',
        description: 'Use plunger or drain snake before any chemicals - often solves the problem',
        saferOption: 'Baking soda + hot water + plunger is safer for minor clogs'
      },
      {
        title: 'Enzyme Cleaners',
        description: 'Use enzyme-based drain cleaners (like Bio-Clean) - slower but much safer',
        saferOption: 'Prevents clogs without harsh chemicals'
      }
    ]
  },
  {
    chemicals: ['drain-cleaner', 'toilet-cleaner'],
    reason: 'Extreme acid-base reaction',
    consequence: 'EXPLOSIVE: Sodium hydroxide (base) + hydrochloric acid creates violent reaction with heat and splashing',
    severity: 'extreme',
    alternatives: [
      {
        title: 'Never Mix Drain Products',
        description: 'If one product does not work, call a plumber - do NOT try multiple chemical products',
        saferOption: 'Chemical reactions in pipes can cause explosive pipe bursts'
      }
    ]
  },
  {
    chemicals: ['rubbing-alcohol', 'hydrogen-peroxide'],
    reason: 'Reduces effectiveness',
    consequence: 'NOT DANGEROUS but less effective - both oxidize each other reducing disinfection power',
    severity: 'medium',
    alternatives: [
      {
        title: 'Use Sequentially',
        description: 'Apply hydrogen peroxide first, let sit 1 minute, then apply rubbing alcohol. Both are more effective alone.',
        saferOption: 'Hydrogen peroxide alone is sufficient for most disinfection needs'
      }
    ]
  }
];

export function checkCompatibility(selectedChemicalIds: string[]): CompatibilityResult {
  if (selectedChemicalIds.length === 0) {
    return {
      isCompatible: true,
      severity: 'safe',
      message: 'No chemicals selected',
    };
  }

  if (selectedChemicalIds.length === 1) {
    const chemical = CHEMICALS.find(c => c.id === selectedChemicalIds[0]);
    return {
      isCompatible: true,
      severity: 'safe',
      message: `${chemical?.name} is safe to use alone`,
      details: 'Always follow product label instructions and use proper ventilation',
      safeMixingInstructions: [
        'Read all product labels before use',
        'Ensure adequate ventilation',
        'Wear appropriate PPE (gloves, eye protection)',
        'Never use more than directed',
        'Store safely away from children and pets'
      ]
    };
  }

  // Check for incompatibilities
  const foundIncompatibilities: Incompatibility[] = [];
  
  for (const incomp of INCOMPATIBILITIES) {
    const hasAllChemicals = incomp.chemicals.every(chemId => 
      selectedChemicalIds.includes(chemId)
    );
    
    if (hasAllChemicals) {
      foundIncompatibilities.push(incomp);
    }
  }

  if (foundIncompatibilities.length > 0) {
    // Get highest severity
    const extremeFound = foundIncompatibilities.some(i => i.severity === 'extreme');
    const highFound = foundIncompatibilities.some(i => i.severity === 'high');
    
    let severity: 'danger' | 'extreme' | 'warning';
    if (extremeFound) {
      severity = 'extreme';
    } else if (highFound) {
      severity = 'danger';
    } else {
      severity = 'warning';
    }

    const chemicalNames = selectedChemicalIds
      .map(id => CHEMICALS.find(c => c.id === id)?.name)
      .filter(Boolean)
      .join(' + ');

    return {
      isCompatible: false,
      severity,
      message: `⛔ NEVER MIX: ${chemicalNames}`,
      details: foundIncompatibilities.map(i => i.consequence).join(' | '),
      incompatibilities: foundIncompatibilities
    };
  }

  // Check for category mixing that might be problematic
  const categories = selectedChemicalIds.map(id => {
    const chem = CHEMICALS.find(c => c.id === id);
    return chem?.category;
  });

  const hasAcid = categories.includes('acid');
  const hasAlkali = categories.includes('alkali');
  
  if (hasAcid && hasAlkali) {
    return {
      isCompatible: false,
      severity: 'caution',
      message: '⚠️ CAUTION: Mixing acids and bases',
      details: 'While not explicitly prohibited, mixing acids and bases can neutralize cleaning power or create heat. Use separately.',
      safeMixingInstructions: [
        'These chemicals may neutralize each other',
        'If you must use both, apply separately with thorough rinsing between',
        'Consider using just one product that fits your cleaning task',
        'Heat may be generated - ensure good ventilation'
      ]
    };
  }

  // If we get here, no major incompatibilities found
  const chemicalNames = selectedChemicalIds
    .map(id => CHEMICALS.find(c => c.id === id)?.name)
    .filter(Boolean)
    .join(' + ');

  return {
    isCompatible: true,
    severity: 'safe',
    message: `✓ ${chemicalNames} - No known dangerous interactions`,
    details: 'While no dangerous reactions are expected, always test on small area first and ensure good ventilation.',
    safeMixingInstructions: [
      'Mix in well-ventilated area',
      'Add chemicals slowly and in proper order',
      'Test on inconspicuous area first',
      'Wear gloves and eye protection',
      'Never mix in closed containers',
      'Label any mixtures clearly',
      'Use immediately - do not store mixed solutions'
    ]
  };
}

export function getChemicalById(id: string): Chemical | undefined {
  return CHEMICALS.find(c => c.id === id);
}

export function searchChemicals(query: string): Chemical[] {
  if (!query.trim()) return CHEMICALS;
  
  const lowerQuery = query.toLowerCase();
  return CHEMICALS.filter(chem => 
    chem.name.toLowerCase().includes(lowerQuery) ||
    chem.commonNames.some(name => name.toLowerCase().includes(lowerQuery)) ||
    chem.uses.some(use => use.toLowerCase().includes(lowerQuery))
  );
}
