// E2E Test Scenarios - No camera needed

export interface TestScenario {
  id: string;
  name: string;
  description: string;
  imageUri: string; // Placeholder - actual image not needed for testing
  detectionResponse: {
    item_type: string;
    material: string;
    mess_type: string;
    severity: 1 | 2 | 3 | 4 | 5;
    confidence: number;
    protocol_id: string;
    summary: string;
    needs_clarification?: boolean;
    clarifying_questions?: string[];
  };
}

export const TEST_SCENARIOS: TestScenario[] = [
  {
    id: 'test-1',
    name: '✅ Happy Path - Kitchen Counter',
    description: 'High confidence, household-safe protocol, no safety issues',
    imageUri: 'https://images.unsplash.com/photo-1556911073-38141963c9e0?w=800',
    detectionResponse: {
      item_type: 'Kitchen Counter',
      material: 'Laminate',
      mess_type: 'Daily grime',
      severity: 2,
      confidence: 0.92,
      protocol_id: 'K001',
      summary: 'Laminate kitchen countertop with light food residue and water spots',
    },
  },
  {
    id: 'test-2',
    name: '⚠️ Low Confidence - Fallback Trigger',
    description: 'Confidence < 0.70, should offer safe fallback',
    imageUri: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800',
    detectionResponse: {
      item_type: 'Countertop',
      material: 'Unknown surface',
      mess_type: 'Stains',
      severity: 2,
      confidence: 0.58,
      protocol_id: 'K001',
      summary: 'Uncertain surface material - low confidence detection',
      needs_clarification: true,
      clarifying_questions: ['Is this laminate, granite, or quartz?'],
    },
  },
  {
    id: 'test-3',
    name: '🛑 Blocked - Acid on Stone',
    description: 'Safety validator should BLOCK with danger modal',
    imageUri: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800',
    detectionResponse: {
      item_type: 'Natural Stone Counter',
      material: 'Marble',
      mess_type: 'Wine stain',
      severity: 3,
      confidence: 0.85,
      protocol_id: 'K001', // This will trigger validation block (acids on stone)
      summary: 'Marble countertop with acidic wine stain - requires stone-safe protocol',
    },
  },
  {
    id: 'test-4',
    name: '🧪 Chemical Warning - Bleach on Fabric',
    description: 'Should show spot test requirement',
    imageUri: 'https://images.unsplash.com/photo-1505798577917-a65157d3320a?w=800',
    detectionResponse: {
      item_type: 'Upholstery',
      material: 'Fabric sofa',
      mess_type: 'Food stain',
      severity: 3,
      confidence: 0.88,
      protocol_id: 'K002',
      summary: 'Fabric upholstery with organic stain - bleach may discolor',
    },
  },
  {
    id: 'test-5',
    name: '⏱️ Guided Mode - Multi-Step',
    description: 'Test guided mode with timers',
    imageUri: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800',
    detectionResponse: {
      item_type: 'Kitchen Counter',
      material: 'Laminate',
      mess_type: 'Grease buildup',
      severity: 3,
      confidence: 0.91,
      protocol_id: 'K002',
      summary: 'Heavy grease on laminate - requires multi-step deep cleaning',
    },
  },
  {
    id: 'test-6',
    name: '🪨 Stone Safe Protocol',
    description: 'Should load STONE_001 fallback',
    imageUri: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
    detectionResponse: {
      item_type: 'Granite Counter',
      material: 'Granite',
      mess_type: 'General cleaning',
      severity: 1,
      confidence: 0.76,
      protocol_id: 'STONE_001',
      summary: 'Natural stone requires pH-neutral safe cleaning',
    },
  },
  {
    id: 'test-7',
    name: '🔒 Pro Required',
    description: 'Should trigger paywall if not Pro subscriber',
    imageUri: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800',
    detectionResponse: {
      item_type: 'Industrial Equipment',
      material: 'Stainless steel',
      mess_type: 'Chemical residue',
      severity: 4,
      confidence: 0.89,
      protocol_id: 'K002', // Pretend this requires Pro
      summary: 'Commercial-grade cleaning requiring professional protocol',
    },
  },
  {
    id: 'test-8',
    name: '❌ Missing Protocol',
    description: 'Protocol ID not in library - should load SAFE_001',
    imageUri: 'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?w=800',
    detectionResponse: {
      item_type: 'Unknown',
      material: 'Unknown',
      mess_type: 'Unknown',
      severity: 2,
      confidence: 0.65,
      protocol_id: 'NONEXISTENT_999',
      summary: 'Edge case - protocol not found in library',
    },
  },
];

export function getTestScenario(id: string): TestScenario | null {
  return TEST_SCENARIOS.find(s => s.id === id) || null;
}
