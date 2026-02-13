// Lifestyle Modes - Different contexts for cleaning and maintenance

export type LifestyleMode = 
  | 'home'
  | 'restaurant'
  | 'hotel'
  | 'medical'
  | 'vehicle_fleet'
  | 'office'
  | 'gym'
  | 'salon'
  | 'workshop'
  | 'retail';

export interface ModeConfig {
  id: LifestyleMode;
  name: string;
  icon: string;
  description: string;
  primaryColor: string;
  categories: string[];
  certifications: string[];
  complianceStandards: string[];
}

export const LIFESTYLE_MODES: Record<LifestyleMode, ModeConfig> = {
  home: {
    id: 'home',
    name: 'Home & Personal',
    icon: 'home',
    description: 'Household items, personal care, and everyday maintenance',
    primaryColor: '#6E78FE',
    categories: [
      'Kitchen Appliances',
      'Bathroom Fixtures',
      'Furniture',
      'Electronics',
      'Personal Care',
      'Textiles & Fabrics',
      'Outdoor Equipment',
      'Toys & Games',
    ],
    certifications: [],
    complianceStandards: ['General Safety', 'EPA Guidelines'],
  },
  restaurant: {
    id: 'restaurant',
    name: 'Restaurant & Food Service',
    icon: 'restaurant',
    description: 'Commercial kitchen equipment, food prep surfaces, dining areas',
    primaryColor: '#FF6B35',
    categories: [
      'Commercial Ovens',
      'Food Prep Surfaces',
      'Refrigeration Units',
      'Dishwashing Equipment',
      'Dining Furniture',
      'Bar Equipment',
      'Food Storage',
      'Ventilation Systems',
    ],
    certifications: ['ServSafe', 'NSF Certification'],
    complianceStandards: ['FDA Food Code', 'Local Health Department', 'OSHA Kitchen Safety'],
  },
  hotel: {
    id: 'hotel',
    name: 'Hotel & Hospitality',
    icon: 'hotel',
    description: 'Guest rooms, lobbies, facilities, and high-traffic areas',
    primaryColor: '#9B59B6',
    categories: [
      'Guest Room Furniture',
      'Bedding & Linens',
      'Bathroom Fixtures',
      'Lobby & Common Areas',
      'Fitness Equipment',
      'Pool & Spa',
      'Carpets & Flooring',
      'HVAC Systems',
    ],
    certifications: ['Green Seal', 'LEED Certification'],
    complianceStandards: ['ADA Compliance', 'Fire Safety Codes', 'Health Department Standards'],
  },
  medical: {
    id: 'medical',
    name: 'Medical & Healthcare',
    icon: 'local-hospital',
    description: 'Medical equipment, patient care items, sterile environments',
    primaryColor: '#E74C3C',
    categories: [
      'Medical Devices',
      'Examination Equipment',
      'Patient Care Items',
      'Sterilization Equipment',
      'Diagnostic Tools',
      'Mobility Aids',
      'Therapy Equipment',
      'Ventilators & Respirators',
    ],
    certifications: ['CDC Guidelines', 'AAMI Standards'],
    complianceStandards: [
      'FDA Medical Device Regulations',
      'HIPAA Compliance',
      'OSHA Bloodborne Pathogens',
      'Joint Commission Standards',
    ],
  },
  vehicle_fleet: {
    id: 'vehicle_fleet',
    name: 'Vehicle Fleet',
    icon: 'local-shipping',
    description: 'Commercial vehicles, fleet maintenance, transportation equipment',
    primaryColor: '#3498DB',
    categories: [
      'Vehicle Interiors',
      'Engine Components',
      'Exterior Surfaces',
      'Cargo Areas',
      'Fleet Equipment',
      'Tires & Wheels',
      'Electronics & Dashboard',
      'Upholstery & Seats',
    ],
    certifications: ['ASE Certification', 'Fleet Maintenance'],
    complianceStandards: ['DOT Regulations', 'OSHA Vehicle Safety', 'EPA Emissions'],
  },
  office: {
    id: 'office',
    name: 'Office & Corporate',
    icon: 'business',
    description: 'Office equipment, workstations, shared spaces',
    primaryColor: '#2C3E50',
    categories: [
      'Computers & Electronics',
      'Office Furniture',
      'Shared Equipment',
      'Conference Rooms',
      'Kitchen & Break Rooms',
      'Carpets & Flooring',
      'HVAC & Air Quality',
      'Sanitization Stations',
    ],
    certifications: ['ISSA Certification', 'LEED for Interiors'],
    complianceStandards: ['OSHA Office Safety', 'ADA Compliance', 'Indoor Air Quality'],
  },
  gym: {
    id: 'gym',
    name: 'Gym & Fitness',
    icon: 'fitness-center',
    description: 'Fitness equipment, locker rooms, high-touch surfaces',
    primaryColor: '#27AE60',
    categories: [
      'Cardio Equipment',
      'Weight Machines',
      'Free Weights',
      'Yoga & Studio Equipment',
      'Locker Rooms',
      'Flooring & Mats',
      'Pool & Spa',
      'Sauna & Steam Rooms',
    ],
    certifications: ['IHRSA Standards', 'NASM Facility'],
    complianceStandards: ['Health Department', 'ADA Compliance', 'Pool Safety Standards'],
  },
  salon: {
    id: 'salon',
    name: 'Salon & Spa',
    icon: 'content-cut',
    description: 'Beauty equipment, styling tools, spa facilities',
    primaryColor: '#E91E63',
    categories: [
      'Styling Tools',
      'Salon Furniture',
      'Sterilization Equipment',
      'Massage Tables',
      'Spa Equipment',
      'Pedicure Stations',
      'Laundry & Linens',
      'Reception Area',
    ],
    certifications: ['Barbicide Certification', 'Spa Industry'],
    complianceStandards: [
      'State Board of Cosmetology',
      'OSHA Salon Safety',
      'Health Department',
    ],
  },
  workshop: {
    id: 'workshop',
    name: 'Workshop & Industrial',
    icon: 'build',
    description: 'Tools, machinery, industrial equipment',
    primaryColor: '#F39C12',
    categories: [
      'Power Tools',
      'Machinery',
      'Work Surfaces',
      'Safety Equipment',
      'Storage Systems',
      'Ventilation',
      'Welding Equipment',
      'Precision Instruments',
    ],
    certifications: ['ANSI Standards', 'ISO Certification'],
    complianceStandards: [
      'OSHA Industrial Safety',
      'Machine Safety Standards',
      'Hazardous Materials',
    ],
  },
  retail: {
    id: 'retail',
    name: 'Retail & Display',
    icon: 'shopping-cart',
    description: 'Store fixtures, display equipment, customer areas',
    primaryColor: '#16A085',
    categories: [
      'Display Cases',
      'Shelving & Racks',
      'Checkout Equipment',
      'Flooring',
      'Windows & Glass',
      'Refrigeration Units',
      'Security Equipment',
      'Signage',
    ],
    certifications: ['Retail Industry Leaders'],
    complianceStandards: ['ADA Compliance', 'Fire Safety', 'Health Department'],
  },
};

export interface UserProfile {
  id: string;
  primaryMode: LifestyleMode;
  activeModes: LifestyleMode[];
  displayName: string;
  organization?: string;
  certifications: string[];
}

// Mode-specific cleaning considerations
export function getModeContext(mode: LifestyleMode): string {
  const contexts: Record<LifestyleMode, string> = {
    home: 'Focus on safety for household members including children and pets. Consider eco-friendly and cost-effective solutions.',
    restaurant: 'Prioritize food safety, cross-contamination prevention, and health code compliance. All surfaces must meet FDA standards.',
    hotel: 'Balance thoroughness with efficiency for high turnover. Maintain luxury appearance while ensuring guest safety.',
    medical: 'CRITICAL: Medical-grade sterilization required. Follow CDC guidelines for infection control. Document all cleaning procedures.',
    vehicle_fleet: 'Consider fuel efficiency, material compatibility with automotive finishes, and driver safety during operation.',
    office: 'Minimize disruption to workflow. Focus on shared surfaces and electronics. Maintain professional appearance.',
    gym: 'Prevent cross-contamination and equipment damage. Focus on sweat, bacteria, and high-touch surfaces.',
    salon: 'State board compliance for sterilization. Protect delicate equipment and maintain sanitary conditions.',
    workshop: 'Safety first: consider chemical reactions with industrial materials. Protect precision tools and machinery.',
    retail: 'Maintain visual appeal while ensuring customer safety. Quick cleaning methods for high-traffic areas.',
  };

  return contexts[mode];
}

// Get universal item categories that apply to all modes
export const UNIVERSAL_ITEM_TYPES = [
  'Electronics',
  'Textiles',
  'Metal Surfaces',
  'Glass & Mirrors',
  'Wood Furniture',
  'Plastic Items',
  'Leather & Vinyl',
  'Ceramic & Tile',
  'Rubber & Silicone',
  'Specialty Equipment',
];

// Sensitive/intimate items that require special handling
export const SENSITIVE_ITEM_CATEGORIES = {
  'Personal Care Devices': {
    items: ['Electric Toothbrush', 'Shaver', 'Hair Dryer', 'Curling Iron'],
    notes: 'Unplug before cleaning. Avoid water in electrical components.',
  },
  'Intimate Wellness': {
    items: ['Personal Massagers', 'Wellness Devices', 'Medical-Grade Silicone Items'],
    notes: 'Body-safe cleaning only. Use toy-specific cleaners or mild soap. Dry thoroughly.',
  },
  'Medical Devices': {
    items: ['CPAP Machine', 'Nebulizer', 'Blood Pressure Monitor', 'Glucose Meter'],
    notes: 'Follow manufacturer cleaning protocols. Maintain sterility where required.',
  },
};

export function getAllCategories(mode: LifestyleMode): string[] {
  return [...LIFESTYLE_MODES[mode].categories, ...UNIVERSAL_ITEM_TYPES];
}
