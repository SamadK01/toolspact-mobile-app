import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/common/Icon';
import { useApp } from '../context/AppContext';

const PAGES = [
  { icon: 'grid', title: 'Everyday tools, one place', body: 'Create, convert, format, and organize without switching between apps.' },
  { icon: 'shield', title: 'Private by design', body: 'Your preferences stay on your device. Exports save directly to Downloads or Gallery.' },
  { icon: 'star', title: 'Start with what matters', body: 'Search tools instantly, save favorites, and pick up where you left off.' },
];

export const OnboardingScreen: React.FC = () => {
  const { theme, completeOnboarding } = useApp();
  const [page, setPage] = useState(0);
  const active = PAGES[page];
  const isLast = page === PAGES.length - 1;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        {page > 0 ? (
          <TouchableOpacity
            onPress={() => setPage((current) => current - 1)}
            style={[styles.backButton, { borderColor: theme.border, backgroundColor: theme.card }]}
            accessibilityLabel="Previous step"
          >
            <Icon name="arrow-left" size={20} color={theme.textPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={[styles.miniMark, { backgroundColor: theme.accent }]}><Icon name="grid" size={18} color="#FFFFFF" /></View>
        )}
        <TouchableOpacity onPress={completeOnboarding} style={styles.skip} hitSlop={12}>
          <Text style={[styles.skipText, { color: theme.textSecondary }]}>Skip</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.hero}>
        <View style={[styles.iconCircle, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
          <Icon name={active.icon} size={44} color={theme.accent} />
        </View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{active.title}</Text>
        <Text style={[styles.body, { color: theme.textSecondary }]}>{active.body}</Text>
      </View>
      <View>
        <View style={styles.dots}>
          {PAGES.map((_, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: index === page ? theme.accent : theme.border }]} />
          ))}
        </View>
        <TouchableOpacity
          onPress={() => (isLast ? completeOnboarding() : setPage((current) => current + 1))}
          style={[styles.primaryButton, { backgroundColor: theme.accent }]}
          activeOpacity={0.85}
        >
          <Text style={styles.primaryButtonText}>{isLast ? 'Open ToolsPact' : 'Continue'}</Text>
          <Icon name={isLast ? 'check' : 'arrow-right'} size={19} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingVertical: 20, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 40, height: 40, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  miniMark: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  skip: { padding: 8 },
  skipText: { fontSize: 15, fontWeight: '700' },
  hero: { alignItems: 'center', paddingHorizontal: 18 },
  iconCircle: { width: 112, height: 112, borderRadius: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  body: { fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 22 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  primaryButton: { minHeight: 54, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
