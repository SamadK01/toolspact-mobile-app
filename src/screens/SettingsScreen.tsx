import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
  Share,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/common/Icon';
import { AdBanner } from '../components/common/AdBanner';
import { isPrivacyOptionsRequired, openAdPrivacyOptions } from '../utils/adManager';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme, isDarkMode, toggleTheme } = useApp();
  const insets = useSafeAreaInsets();
  const showAdPrivacyOption = isPrivacyOptionsRequired();
  const openWebsite = () => Linking.openURL('https://tools.wskcommerce.com/').catch(() => undefined);
  const openSupportEmail = (subject: string) =>
    Linking.openURL(`mailto:support@wskcommerce.com?subject=${encodeURIComponent(subject)}`).catch(
      () => openWebsite()
    );
  const shareApp = () =>
    Share.share({
      message:
        'Check out ToolsPact — 24 free privacy-first PDF, Image, Video, Spreadsheet & Developer tools on mobile: https://tools.wskcommerce.com/',
    }).catch(() => undefined);

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          App preferences & options
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 12) + 24 }]}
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
          {showAdPrivacyOption && (
            <TouchableOpacity
              style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]}
              onPress={() => openAdPrivacyOptions()}
            >
              <View style={styles.rowLeft}>
                <Icon name="sliders" size={20} color={theme.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Ad Privacy Choices</Text>
                  <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                    Manage your Google AdMob consent settings
                  </Text>
                </View>
              </View>
              <Icon name="arrow-right" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          )}
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]}>
            <View style={styles.rowLeft}>
              <Icon name="check" size={20} color={theme.success} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Privacy-First Processing</Text>
                <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                  20 tools run 100% offline on-device; 4 AI & web tools use secure HTTPS.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Support & Help */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>SUPPORT & HELP</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => openSupportEmail('ToolsPact Android Support')}
          >
            <View style={styles.rowLeft}>
              <Icon name="mail" size={20} color={theme.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Contact Support</Text>
                <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                  support@wskcommerce.com
                </Text>
              </View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]}
            onPress={() => openSupportEmail('ToolsPact Bug Report / Feedback (v1.0.0)')}
          >
            <View style={styles.rowLeft}>
              <Icon name="message" size={20} color={theme.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Report a Bug or Feedback</Text>
                <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                  Tell us what to fix or add next
                </Text>
              </View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]}
            onPress={shareApp}
          >
            <View style={styles.rowLeft}>
              <Icon name="share" size={20} color={theme.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Share ToolsPact</Text>
                <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>
                  Recommend to friends & teammates
                </Text>
              </View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* About App */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>ABOUT</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>App Name</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>ToolsPact</Text>
          </View>
          <View style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Version</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>1.0.0</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Engine</Text>
            <Text style={[styles.rowValue, { color: theme.textSecondary }]}>Native Android & On-Device</Text>
          </View>
          <TouchableOpacity style={[styles.row, { borderTopWidth: 1, borderTopColor: theme.border }]} onPress={openWebsite}>
            <View style={styles.rowLeft}>
              <Icon name="globe" size={20} color={theme.accent} />
              <View><Text style={[styles.rowLabel, { color: theme.textPrimary }]}>Created by WSK Commerce</Text><Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>tools.wskcommerce.com</Text></View>
            </View>
            <Icon name="arrow-right" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        <AdBanner marginVertical={16} />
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
