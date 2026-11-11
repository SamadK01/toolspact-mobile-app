import React, { useEffect, useRef } from 'react';
import { Animated, BackHandler, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/common/Icon';
import { useApp } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { theme } = useApp();
  const pulse = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.94, duration: 700, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <TouchableOpacity
        onPress={() => {
          if (Platform.OS === 'android') BackHandler.exitApp();
        }}
        style={[styles.backButton, { borderColor: theme.border, backgroundColor: theme.card }]}
        accessibilityLabel="Exit app"
      >
        <Icon name="arrow-left" size={20} color={theme.textPrimary} />
      </TouchableOpacity>
      <View style={styles.content}>
        <View style={[styles.glow, { backgroundColor: theme.accentLight }]} />
        <Animated.View style={[styles.mark, { backgroundColor: theme.accent, transform: [{ scale: pulse }] }]}>
          <Icon name="grid" size={34} color="#FFFFFF" />
        </Animated.View>
        <Text style={[styles.title, { color: theme.textPrimary }]}>ToolsPact</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Private tools. Powerful results.</Text>
      </View>
      <View style={styles.loader}>
        <Animated.View style={[styles.pulseDot, { backgroundColor: theme.accent, transform: [{ scale: pulse }] }]} />
        <Text style={[styles.loadingText, { color: theme.textMuted }]}>Preparing your workspace</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 32 },
  backButton: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', marginTop: '45%' },
  glow: { position: 'absolute', width: 230, height: 230, borderRadius: 115, top: -76 },
  mark: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  subtitle: { fontSize: 15, marginTop: 6 },
  loader: { alignItems: 'center', gap: 12, paddingBottom: 12 },
  pulseDot: { width: 10, height: 10, borderRadius: 5 },
  loadingText: { fontSize: 13, fontWeight: '600' },
});
