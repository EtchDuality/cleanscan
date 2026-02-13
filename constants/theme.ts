// Multi-generational theme: Trendy for teens, accessible for parents/grandparents

export const colors = {
  // Base - High contrast for better readability
  background: '#FFFFFF',
  backgroundDark: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceLight: '#F3F4F6',
  
  // Brand - Professional and trustworthy
  primary: '#4F46E5', // Indigo 600 - more professional
  primaryDark: '#4338CA',
  primaryLight: '#A5B4FC',
  accent: '#7C3AED', // Purple 600 - more muted
  
  // Text - Clear hierarchy with strong contrast
  text: '#1F2937', // Dark gray for maximum readability
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',
  
  // Semantic - Recognizable colors
  success: '#10B981', // Green
  warning: '#F59E0B', // Amber
  danger: '#EF4444', // Red
  info: '#3B82F6', // Blue
  
  // UI Elements
  border: '#E5E7EB',
  divider: '#D1D5DB',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Light mode friendly backgrounds
  card: '#FFFFFF',
  badge: '#F3F4F6',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  // Larger base sizes for better readability across ages
  sizes: {
    xs: 13, // Increased from 12
    sm: 15, // Increased from 14
    md: 17, // Increased from 16
    lg: 20, // Increased from 18
    xl: 24, // Increased from 20
    xxl: 28, // Increased from 24
    xxxl: 34, // Increased from 28
    jumbo: 42, // New size for big headings
  },
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
  },
  // Line heights for comfortable reading
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const borderRadius = {
  sm: 12, // Increased from 8 - friendlier, more modern
  md: 16, // Increased from 12
  lg: 20, // Increased from 16
  xl: 24, // Increased from 20
  full: 9999,
};

// Touch target sizes - Important for all ages
export const touchTargets = {
  minimum: 48, // iOS/Android minimum
  comfortable: 56, // Comfortable for all users
  large: 64, // Extra large for critical actions
};

// Elevation/Shadow presets
export const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

// Animation timings
export const animations = {
  fast: 200,
  normal: 300,
  slow: 500,
};
