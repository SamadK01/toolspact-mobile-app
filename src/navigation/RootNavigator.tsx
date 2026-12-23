import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { HomeScreen } from '../screens/HomeScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';

// Dev & Text Tools
import { JsonFormatterScreen } from '../screens/tools/dev/JsonFormatterScreen';
import { Base64Screen } from '../screens/tools/dev/Base64Screen';
import { HashGeneratorScreen } from '../screens/tools/dev/HashGeneratorScreen';
import { MarkdownStudioScreen } from '../screens/tools/dev/MarkdownStudioScreen';
import { FaviconGeneratorScreen } from '../screens/tools/dev/FaviconGeneratorScreen';

// Spreadsheet Tools
import { XlsxToCsvScreen } from '../screens/tools/spreadsheet/XlsxToCsvScreen';
import { CsvToXlsxScreen } from '../screens/tools/spreadsheet/CsvToXlsxScreen';

// PDF & Document Suite
import { PdfHubScreen } from '../screens/tools/pdf/PdfHubScreen';
import { PdfCompressorScreen } from '../screens/tools/pdf/PdfCompressorScreen';
import { DocScannerScreen } from '../screens/tools/pdf/DocScannerScreen';
import { PdfOrganizerScreen } from '../screens/tools/pdf/PdfOrganizerScreen';
import { WordToPdfScreen } from '../screens/tools/doc/WordToPdfScreen';
import { PdfToWordScreen } from '../screens/tools/doc/PdfToWordScreen';
import { AtsCheckerScreen } from '../screens/tools/doc/AtsCheckerScreen';

// Media, Video & Vector Tools
import { ImageCompressorScreen } from '../screens/tools/media/ImageCompressorScreen';
import { BgRemoverScreen } from '../screens/tools/media/BgRemoverScreen';
import { FormatConverterScreen } from '../screens/tools/media/FormatConverterScreen';
import { ImageCropperScreen } from '../screens/tools/media/ImageCropperScreen';
import { ImageEnhancerScreen } from '../screens/tools/media/ImageEnhancerScreen';
import { GifStudioScreen } from '../screens/tools/media/GifStudioScreen';
import { ColorExtractorScreen } from '../screens/tools/media/ColorExtractorScreen';
import { VideoCompressorScreen } from '../screens/tools/video/VideoCompressorScreen';
import { VideoEditorScreen } from '../screens/tools/video/VideoEditorScreen';
import { SvgEditorScreen } from '../screens/tools/vector/SvgEditorScreen';

import { Icon } from '../components/common/Icon';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_META: Record<string, { label: string; icon: string }> = {
  HomeTab: { label: 'Home', icon: 'home' },
  CategoriesTab: { label: 'Categories', icon: 'grid' },
  FavoritesTab: { label: 'Saved', icon: 'star' },
  SettingsTab: { label: 'Settings', icon: 'settings' },
};

function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.floatingOuter,
        {
          backgroundColor: theme.background,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <View
        style={[
          styles.floatingPill,
          {
            backgroundColor: theme.tabBar,
            borderColor: theme.tabBarBorder,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] || { label: route.name, icon: 'grid' };
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel || meta.label}
              onPress={onPress}
              activeOpacity={0.8}
              style={[
                styles.tabItem,
                isFocused && { backgroundColor: theme.tabBarActiveBg },
              ]}
            >
              <Icon
                name={isFocused && meta.icon === 'star' ? 'star-filled' : meta.icon}
                size={20}
                color={isFocused ? theme.tabBarActive : theme.tabBarInactive}
              />
              <Text
                style={[
                  styles.tabLabel,
                  { color: isFocused ? theme.tabBarActive : theme.tabBarInactive },
                ]}
                numberOfLines={1}
                allowFontScaling={false}
              >
                {meta.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function BottomTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="CategoriesTab" component={CategoriesScreen} />
      <Tab.Screen name="FavoritesTab" component={FavoritesScreen} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { theme, isDarkMode } = useApp();

  return (
    <NavigationContainer
      theme={{
        dark: isDarkMode,
        colors: {
          primary: theme.accent,
          background: theme.background,
          card: theme.card,
          text: theme.textPrimary,
          border: theme.border,
          notification: theme.accent,
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '800' },
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="MainTabs" component={BottomTabs} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />

        {/* Dev & Text Utilities */}
        <Stack.Screen name="JsonFormatter" component={JsonFormatterScreen} />
        <Stack.Screen name="Base64" component={Base64Screen} />
        <Stack.Screen name="HashGenerator" component={HashGeneratorScreen} />
        <Stack.Screen name="MarkdownStudio" component={MarkdownStudioScreen} />
        <Stack.Screen name="FaviconGenerator" component={FaviconGeneratorScreen} />

        {/* Spreadsheet & Data Tools */}
        <Stack.Screen name="XlsxToCsv" component={XlsxToCsvScreen} />
        <Stack.Screen name="CsvToXlsx" component={CsvToXlsxScreen} />

        {/* PDF & Document Suite */}
        <Stack.Screen name="PdfHub" component={PdfHubScreen} />
        <Stack.Screen name="PdfCompressor" component={PdfCompressorScreen} />
        <Stack.Screen name="DocScanner" component={DocScannerScreen} />
        <Stack.Screen name="PdfOrganizer" component={PdfOrganizerScreen} />
        <Stack.Screen name="WordToPdf" component={WordToPdfScreen} />
        <Stack.Screen name="PdfToWord" component={PdfToWordScreen} />
        <Stack.Screen name="AtsChecker" component={AtsCheckerScreen} />

        {/* Media, Video & Vector Suite */}
        <Stack.Screen name="ImageCompressor" component={ImageCompressorScreen} />
        <Stack.Screen name="BgRemover" component={BgRemoverScreen} />
        <Stack.Screen name="FormatConverter" component={FormatConverterScreen} />
        <Stack.Screen name="ImageCropper" component={ImageCropperScreen} />
        <Stack.Screen name="ImageEnhancer" component={ImageEnhancerScreen} />
        <Stack.Screen name="GifStudio" component={GifStudioScreen} />
        <Stack.Screen name="ColorExtractor" component={ColorExtractorScreen} />
        <Stack.Screen name="VideoCompressor" component={VideoCompressorScreen} />
        <Stack.Screen name="VideoEditor" component={VideoEditorScreen} />
        <Stack.Screen name="SvgEditor" component={SvgEditorScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  floatingOuter: {
    paddingHorizontal: 14,
    paddingTop: 8,
    alignItems: 'center',
  },
  floatingPill: {
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 6,
    borderRadius: 24,
    borderWidth: 1,
    elevation: 12,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 18,
    gap: 3,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
