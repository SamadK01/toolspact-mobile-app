import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { HomeScreen } from '../screens/HomeScreen';
import { CategoriesScreen } from '../screens/CategoriesScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';

// Phase 2: Dev & Text Tools
import { JsonFormatterScreen } from '../screens/tools/dev/JsonFormatterScreen';
import { Base64Screen } from '../screens/tools/dev/Base64Screen';
import { HashGeneratorScreen } from '../screens/tools/dev/HashGeneratorScreen';
import { MarkdownStudioScreen } from '../screens/tools/dev/MarkdownStudioScreen';
import { FaviconGeneratorScreen } from '../screens/tools/dev/FaviconGeneratorScreen';

// Phase 3: Spreadsheet Tools
import { XlsxToCsvScreen } from '../screens/tools/spreadsheet/XlsxToCsvScreen';
import { CsvToXlsxScreen } from '../screens/tools/spreadsheet/CsvToXlsxScreen';

// Phase 4: PDF & Document Suite
import { PdfHubScreen } from '../screens/tools/pdf/PdfHubScreen';
import { PdfCompressorScreen } from '../screens/tools/pdf/PdfCompressorScreen';
import { DocScannerScreen } from '../screens/tools/pdf/DocScannerScreen';
import { PdfOrganizerScreen } from '../screens/tools/pdf/PdfOrganizerScreen';
import { WordToPdfScreen } from '../screens/tools/doc/WordToPdfScreen';
import { PdfToWordScreen } from '../screens/tools/doc/PdfToWordScreen';
import { AtsCheckerScreen } from '../screens/tools/doc/AtsCheckerScreen';

// Phase 5 & 6: Media, Video & Vector Tools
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

function BottomTabs() {
  const { theme } = useApp();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 8);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          height: 56 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.tabBarActive,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarAllowFontScaling: false,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Icon name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="CategoriesTab"
        component={CategoriesScreen}
        options={{
          tabBarLabel: 'Categories',
          tabBarIcon: ({ color, size }) => <Icon name="grid" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesScreen}
        options={{
          tabBarLabel: 'Favorites',
          tabBarIcon: ({ color, size }) => <Icon name="star" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Icon name="settings" size={size} color={color} />,
        }}
      />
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
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={BottomTabs} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />

        {/* Phase 2: Dev & Text Utilities */}
        <Stack.Screen name="JsonFormatter" component={JsonFormatterScreen} />
        <Stack.Screen name="Base64" component={Base64Screen} />
        <Stack.Screen name="HashGenerator" component={HashGeneratorScreen} />
        <Stack.Screen name="MarkdownStudio" component={MarkdownStudioScreen} />
        <Stack.Screen name="FaviconGenerator" component={FaviconGeneratorScreen} />

        {/* Phase 3: Spreadsheet & Data Tools */}
        <Stack.Screen name="XlsxToCsv" component={XlsxToCsvScreen} />
        <Stack.Screen name="CsvToXlsx" component={CsvToXlsxScreen} />

        {/* Phase 4: PDF & Document Suite */}
        <Stack.Screen name="PdfHub" component={PdfHubScreen} />
        <Stack.Screen name="PdfCompressor" component={PdfCompressorScreen} />
        <Stack.Screen name="DocScanner" component={DocScannerScreen} />
        <Stack.Screen name="PdfOrganizer" component={PdfOrganizerScreen} />
        <Stack.Screen name="WordToPdf" component={WordToPdfScreen} />
        <Stack.Screen name="PdfToWord" component={PdfToWordScreen} />
        <Stack.Screen name="AtsChecker" component={AtsCheckerScreen} />

        {/* Phase 5 & 6: Media, Video & Vector Suite */}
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
