import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../components/common/Header';
import { Icon } from '../components/common/Icon';
import { useApp } from '../context/AppContext';

const WEBSITE_URL = 'https://tools.wskcommerce.com/privacy-policy';

export const PrivacyPolicyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const openWebsite = () => Linking.openURL(WEBSITE_URL).catch(() => undefined);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header title="Privacy Policy" subtitle="Your data stays in your control" showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: theme.accentLight, borderColor: theme.border }]}>
          <Icon name="shield" size={30} color={theme.accent} />
          <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>Privacy-first utilities</Text>
          <Text style={[styles.heroText, { color: theme.textSecondary }]}>ToolsPact is designed to process your work on your device whenever the selected feature supports local processing.</Text>
        </View>
        <PolicySection title="What we store" text="The app stores only your theme preference, favorite tools, recent tools, and whether you completed onboarding. This data is stored locally on your device." />
        <PolicySection title="Your files" text="Files selected in the app are used only for the active tool and export workflow. Android exports are saved to your device's Downloads or Gallery folders." />
        <PolicySection title="Permissions" text="Storage and media permissions are requested only when needed to select or save files. You can change permissions at any time in Android Settings." />
        <PolicySection title="AI Background Remover" text="The Background Remover opens the ToolPact AI workflow inside the app. It requires an internet connection when the tool and its model are first loaded; the workflow processes the selected image locally in the embedded browser and caches the model on your device." />
        <PolicySection title="External services" text="Other tools do not use a built-in cloud processing service. Future AI or server-backed features will clearly state when an internet connection or external processing is required." />
        <PolicySection title="Contact and updates" text="For the latest policy and product information, visit the ToolsPact website." />
        <TouchableOpacity onPress={openWebsite} style={[styles.websiteButton, { backgroundColor: theme.accent }]}>
          <Text style={styles.websiteText}>View policy on the web</Text>
          <Icon name="arrow-right" size={18} color="#FFFFFF" />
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
});
