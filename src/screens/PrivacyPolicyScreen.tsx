import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/common/Header';
import { Icon } from '../components/common/Icon';
import { useApp } from '../context/AppContext';

const WEBSITE_URL = 'https://tools.wskcommerce.com/privacy-policy';
const SUPPORT_EMAIL = 'support@wskcommerce.com';

export const PrivacyPolicyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const openWebsite = () => Linking.openURL(WEBSITE_URL).catch(() => undefined);
  const emailSupport = () =>
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('ToolsPact Privacy & Support')}`).catch(
      () => openWebsite()
    );

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header title="Privacy Policy" subtitle="Your data stays in your control" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: theme.accentLight, borderColor: theme.border }]}>
          <Icon name="shield" size={30} color={theme.accent} />
          <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>Privacy-first utilities</Text>
          <Text style={[styles.heroText, { color: theme.textSecondary }]}>ToolsPact is designed to process your work on your device whenever the selected feature supports local processing.</Text>
        </View>
        <PolicySection title="What we store" text="The app stores only your theme preference, favorite tools, recent tools, and onboarding state locally on your device. We do not require an account or upload your personal files." />
        <PolicySection title="On-device offline processing" text="20 of 24 tools (including Image Compressor, Cropper, Enhancer, Format Converter, PDF Compressor, PDF Suite, Document Scanner, Video Compressor, Video Editor, Spreadsheets, and Developer tools) run 100% locally on your device. Exported files are saved to your device's Downloads or Gallery folders." />
        <PolicySection title="Permissions & photo picker" text="ToolsPact uses the Android System Photo Picker and Document Picker so you grant access only to the specific files you choose. Camera permission is requested only when you tap Scan Document." />
        <PolicySection title="AI & web-powered tools" text="4 specialized tools (AI Background Remover, Resume ATS Checker, PDF to Word, and GIF Studio) load secure ToolsPact web workflows inside the app and require an internet connection." />
        <PolicySection title="Advertising (Google AdMob)" text="To keep all utilities free, ToolsPact displays non-intrusive ads powered by Google AdMob. Google may use device identifiers (such as the Android Advertising ID) to serve and measure ads in accordance with Google's Privacy Policy. Where required (such as the EEA/UK), you can manage your consent choice via Google's consent prompt." />
        <PolicySection title="Contact and support" text="For privacy questions, data inquiries, or technical support, email support@wskcommerce.com or visit tools.wskcommerce.com." />
        <TouchableOpacity onPress={openWebsite} style={[styles.websiteButton, { backgroundColor: theme.accent }]}>
          <Text style={styles.websiteText}>View policy on the web</Text>
          <Icon name="arrow-right" size={18} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={emailSupport}
          style={[styles.supportButton, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Icon name="mail" size={18} color={theme.accent} />
          <Text style={[styles.supportText, { color: theme.textPrimary }]}>Email Support (support@wskcommerce.com)</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const PolicySection: React.FC<{ title: string; text: string }> = ({ title, text }) => {
  const { theme } = useApp();
  return <View style={[styles.section, { borderBottomColor: theme.border }]}><Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>{title}</Text><Text style={[styles.sectionText, { color: theme.textSecondary }]}>{text}</Text></View>;
};

const styles = StyleSheet.create({
  container: { flex: 1 }, content: { padding: 20, paddingBottom: 36 },
  hero: { borderRadius: 18, borderWidth: 1, padding: 20, marginBottom: 12 }, heroTitle: { fontSize: 19, fontWeight: '800', marginTop: 12 }, heroText: { fontSize: 14, lineHeight: 21, marginTop: 6 },
  section: { paddingVertical: 18, borderBottomWidth: 1 }, sectionTitle: { fontSize: 16, fontWeight: '800' }, sectionText: { fontSize: 14, lineHeight: 21, marginTop: 7 },
  websiteButton: { minHeight: 52, borderRadius: 15, marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }, websiteText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  supportButton: { minHeight: 50, borderRadius: 15, borderWidth: 1, marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 14 }, supportText: { fontSize: 13.5, fontWeight: '700' },
});
