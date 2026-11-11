export interface ThemeColors {
  background: string;
  card: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentLight: string;
  border: string;
  inputBg: string;
  tabBar: string;
  tabBarActive: string;
  tabBarInactive: string;
  success: string;
  error: string;
  warning: string;
  info: string;
}

export const darkTheme: ThemeColors = {
  background: '#0B1020',
  card: '#182238',
  cardBorder: 'rgba(255, 255, 255, 0.08)',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  accent: '#7C83FD',
  accentLight: 'rgba(124, 131, 253, 0.18)',
  border: '#32415D',
  inputBg: '#10192B',
  tabBar: '#141E31',
  tabBarActive: '#9EA4FF',
  tabBarInactive: '#71809A',
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
};

export const lightTheme: ThemeColors = {
  background: '#F8FAFC',
  card: '#FFFFFF',
  cardBorder: 'rgba(0, 0, 0, 0.06)',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accent: '#4F46E5',
  accentLight: 'rgba(79, 70, 229, 0.1)',
  border: '#E2E8F0',
  inputBg: '#F1F5F9',
  tabBar: '#FFFFFF',
  tabBarActive: '#4F46E5',
  tabBarInactive: '#94A3B8',
  success: '#059669',
  error: '#DC2626',
  warning: '#D97706',
  info: '#2563EB',
};

export const categoryColors: Record<string, { bg: string; text: string; gradient: string[] }> = {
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
    gradient: ['#EF4444', '#F97316'],
  },
  'document-utilities': {
    bg: '#3B82F6',
    text: '#DBEAFE',
    gradient: ['#3B82F6', '#6366F1'],
  },
  spreadsheets: {
    bg: '#10B981',
    text: '#D1FAE5',
    gradient: ['#10B981', '#059669'],
  },
  'dev-tools': {
    bg: '#F59E0B',
    text: '#FEF3C7',
    gradient: ['#F59E0B', '#EF4444'],
  },
  vector: {
    bg: '#EC4899',
    text: '#FCE7F3',
    gradient: ['#EC4899', '#8B5CF6'],
  },
};
