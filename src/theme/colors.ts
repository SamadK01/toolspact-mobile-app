export interface ThemeColors {
  background: string;
  surfaceSubtle: string;
  card: string;
  cardElevated: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentEnd: string;
  accentLight: string;
  border: string;
  inputBg: string;
  tabBar: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarActiveBg: string;
  tabBarInactive: string;
  success: string;
  error: string;
  warning: string;
  info: string;
  heroStart: string;
  heroEnd: string;
  shadowColor: string;
}

export const darkTheme: ThemeColors = {
  background: '#070B16',
  surfaceSubtle: '#0D1324',
  card: '#121B30',
  cardElevated: '#182440',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  textPrimary: '#F8FAFC',
  textSecondary: '#9AA8C2',
  textMuted: '#64748B',
  accent: '#7C83FD',
  accentEnd: '#A855F7',
  accentLight: 'rgba(124, 131, 253, 0.16)',
  border: 'rgba(148, 163, 184, 0.16)',
  inputBg: '#0D1426',
  tabBar: 'rgba(17, 25, 44, 0.96)',
  tabBarBorder: 'rgba(148, 163, 184, 0.2)',
  tabBarActive: '#A5B4FC',
  tabBarActiveBg: 'rgba(124, 131, 253, 0.2)',
  tabBarInactive: '#7B8AA6',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  heroStart: '#182246',
  heroEnd: '#10172C',
  shadowColor: '#000000',
};

export const lightTheme: ThemeColors = {
  background: '#F4F6FB',
  surfaceSubtle: '#EEF2FA',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  cardBorder: 'rgba(15, 23, 42, 0.06)',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accent: '#4F46E5',
  accentEnd: '#7C3AED',
  accentLight: 'rgba(79, 70, 229, 0.1)',
  border: '#E2E8F0',
  inputBg: '#F1F5F9',
  tabBar: 'rgba(255, 255, 255, 0.97)',
  tabBarBorder: 'rgba(15, 23, 42, 0.08)',
  tabBarActive: '#4F46E5',
  tabBarActiveBg: 'rgba(79, 70, 229, 0.12)',
  tabBarInactive: '#64748B',
  success: '#059669',
  error: '#DC2626',
  warning: '#D97706',
  info: '#2563EB',
  heroStart: '#EEF2FF',
  heroEnd: '#F8FAFF',
  shadowColor: '#0F172A',
};

export const categoryColors: Record<string, { bg: string; text: string; gradient: [string, string] }> = {
  'media-image': {
    bg: '#8B5CF6',
    text: '#DDD6FE',
    gradient: ['#8B5CF6', '#D946EF'],
  },
  'media-video': {
    bg: '#06B6D4',
    text: '#CFFAFE',
    gradient: ['#06B6D4', '#3B82F6'],
  },
  'pdf-docs': {
    bg: '#EF4444',
    text: '#FEE2E2',
    gradient: ['#F43F5E', '#FB923C'],
  },
  'document-utilities': {
    bg: '#3B82F6',
    text: '#DBEAFE',
    gradient: ['#3B82F6', '#6366F1'],
  },
  spreadsheets: {
    bg: '#10B981',
    text: '#D1FAE5',
    gradient: ['#10B981', '#14B8A6'],
  },
  'dev-tools': {
    bg: '#F59E0B',
    text: '#FEF3C7',
    gradient: ['#F59E0B', '#F97316'],
  },
  vector: {
    bg: '#EC4899',
    text: '#FCE7F3',
    gradient: ['#EC4899', '#8B5CF6'],
  },
};
