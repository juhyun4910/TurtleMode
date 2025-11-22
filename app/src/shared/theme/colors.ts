export const colors = {
  // Primary (Orange) - 대표색상: orange-400
  primary: {
    50: '#fff7ed',
    100: '#ffedd5',
    200: '#fed7aa',
    300: '#fdba74',
    400: '#fb923c',  // Main orange color
    500: '#f97316',
    600: '#ea580c',
    700: '#c2410c',
    800: '#9a3412',
    900: '#7c2d12',
  },

  // Background
  background: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',   // gray-50
    tertiary: '#F3F4F6',    // gray-100
  },

  // Text
  text: {
    primary: '#111827',     // gray-900
    secondary: '#6B7280',   // gray-500
    tertiary: '#9CA3AF',    // gray-400
    inverse: '#FFFFFF',
  },

  // Status
  status: {
    success: '#22C55E',     // green-500
    warning: '#F59E0B',     // amber-500
    error: '#EF4444',       // red-500
    info: '#3B82F6',        // blue-500
  },

  // Border
  border: {
    light: '#E5E7EB',       // gray-200
    default: '#D1D5DB',     // gray-300
  },
} as const;

export type Colors = typeof colors;
