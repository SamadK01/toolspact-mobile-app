import React, { useState } from 'react';
import { ActivityIndicator, Linking, NativeModules, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';

const BACKGROUND_REMOVER_URL = 'https://tools.wskcommerce.com/tools/bg-remover';

// The website also has a draggable support bot.  It is useful on the desktop
// site, but duplicates the app experience and can cover the export controls on
// compact Android screens.  Target its explicit accessibility label rather
// than hiding generic fixed-position page controls.
const APP_WEBVIEW_CSS = `
  html { -webkit-text-size-adjust: 100% !important; text-size-adjust: 100% !important; }
  *, *::before, *::after { box-sizing: border-box !important; }
  main, main * { min-width: 0; }
  main p, main blockquote, main span, main h1, main h2, main h3 { overflow-wrap: anywhere; }
  main img, main svg, main canvas { max-width: 100%; }
  main input, main select, main textarea, main button { max-width: 100%; }
  section[aria-labelledby="reviews-heading"], footer { display: none !important; }
  button.fixed.bottom-5.right-5 { display: none !important; }
  button[aria-label="Open or drag Toolpact AI assistant"] { display: none !important; }
  button[aria-label="Open or drag Toolpact AI assistant"] + * { display: none !important; }
`;

const injectMobileLayout = `
  (function () {
    var applyAppLayout = function () {
      if (!document.getElementById('toolspact-native-layout')) {
        var style = document.createElement('style');
        style.id = 'toolspact-native-layout';
        style.textContent = ${JSON.stringify(APP_WEBVIEW_CSS)};
        (document.head || document.documentElement).appendChild(style);
      }
      document.querySelectorAll('button[aria-label="Open or drag Toolpact AI assistant"]').forEach(function (button) {
        var wrapper = button.closest('.pointer-events-none.fixed') || button.parentElement;
        if (wrapper) wrapper.style.display = 'none';
      });
    };
    applyAppLayout();
    new MutationObserver(applyAppLayout).observe(document.documentElement, { childList: true, subtree: true });
  })();
  true;
`;

const hasEmbeddedWebView = Boolean(NativeModules.RNCWebViewModule);
const EmbeddedWebView = hasEmbeddedWebView ? require('react-native-webview').WebView : null;

/** Uses the production ToolPact AI pipeline instead of a simulated native preview. */
export const BgRemoverScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [isLoading, setIsLoading] = useState(hasEmbeddedWebView);
  const [loadError, setLoadError] = useState(false);
  const openInBrowser = () => Linking.openURL(BACKGROUND_REMOVER_URL).catch(() => undefined);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="AI Background Remover"
        subtitle="Professional cutouts powered by ToolsPact AI"
        showBack
        onBack={() => navigation.goBack()}
      />
      <View style={styles.webContainer}>
        {EmbeddedWebView ? (
          <EmbeddedWebView
            source={{ uri: BACKGROUND_REMOVER_URL }}
            style={[styles.webview, { backgroundColor: theme.background }]}
            originWhitelist={['https://tools.wskcommerce.com/*']}
            javaScriptEnabled
            domStorageEnabled
            cacheEnabled
            androidLayerType="hardware"
            textZoom={100}
            scalesPageToFit={false}
            allowsFullscreenVideo
            setSupportMultipleWindows={false}
            injectedJavaScriptBeforeContentLoaded={injectMobileLayout}
            injectedJavaScript={injectMobileLayout}
            onLoadEnd={() => setIsLoading(false)}
            onError={() => {
              setLoadError(true);
              setIsLoading(false);
            }}
          />
        ) : (
          <View style={[styles.fallback, { backgroundColor: theme.background }]}>
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>AI Background Remover</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Open the working ToolsPact AI remover to create a real transparent cutout.</Text>
            <TouchableOpacity onPress={openInBrowser} style={[styles.openButton, { backgroundColor: theme.accent }]}>
              <Text style={styles.openButtonText}>Open AI Background Remover</Text>
            </TouchableOpacity>
          </View>
        )}
        {isLoading && (
          <View style={[styles.loadingOverlay, { backgroundColor: theme.background }]}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>Loading AI Background Remover</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>The model loads on first use and stays in your device cache.</Text>
          </View>
        )}
        {loadError && (
          <View style={[styles.errorOverlay, { backgroundColor: theme.background }]}>
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>Could not load the AI tool</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Check your internet connection, then open this tool again.</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  webContainer: { flex: 1 },
  webview: { flex: 1 },
  loadingOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  errorOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  loadingTitle: { fontSize: 18, fontWeight: '800', marginTop: 18, textAlign: 'center' },
  loadingText: { fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: 'center' },
  openButton: { marginTop: 24, minHeight: 52, borderRadius: 15, paddingHorizontal: 20, justifyContent: 'center' },
  openButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
