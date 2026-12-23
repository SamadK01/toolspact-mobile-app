import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/common/Icon';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme } = useApp();
  const insets = useSafeAreaInsets();
  const openWebsite = () => Linking.openURL('https://tools.wskcommerce.com/').catch(() => undefined);

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          App preferences & options
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 12) + 92 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>PREFERENCES</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Icon name={isDarkMode ? 'moon' : 'sun'} size={20} color={theme.accent} />
              <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>PRIVACY & SECURITY</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('PrivacyPolicy')}>
            <View style={styles.rowLeft}>
              <Icon name="shield" size={20} color={theme.accent} />
              <View><Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Privacy Policy</Text><Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>How local data and files are handled</Text></View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]}>
            <View style={styles.rowLeft}>
              <Icon name="check" size={20} color={theme.success} />
              <View>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>100% Offline Processing</Text>
                <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                  All calculations stay strictly on your device.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* About App */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>ABOUT</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>App Name</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>ToolsPact Mobile</Text>
          </View>
          <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Version</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>1.0.0 (Release Candidate)</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Platform</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>React Native Native CLI</Text>
          </View>
          <TouchableOpacity style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]} onPress={openWebsite}>
            <View style={styles.rowLeft}>
              <Icon name="globe" size={20} color={theme.accent} />
              <View><Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Created by WSK Commerce</Text><Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>tools.wskcommerce.com</Text></View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 12,
  },
  rowSublabel: {
    fontSize: 12,
    marginLeft: 12,
    marginTop: 2,
  },
  rowValue: {
    fontSize: 14,
  },
});
