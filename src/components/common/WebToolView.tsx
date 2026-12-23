import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  NativeModules,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { Header } from './Header';
import { Icon } from './Icon';
import { downloadFileToDevice, shareFile } from '../../utils/fileSaver';

interface WebToolViewProps {
  title: string;
  subtitle: string;
  url: string;
  loadingMessage?: string;
  navigation: any;
}

const APP_WEBVIEW_CSS = `
  html, body {
    -webkit-text-size-adjust: 100% !important;
    text-size-adjust: 100% !important;
    overflow-x: hidden !important;
    max-width: 100vw !important;
  }
  *, *::before, *::after { box-sizing: border-box !important; }
  main { padding-top: 12px !important; padding-bottom: 24px !important; }
  main, main * { min-width: 0; }
  main p, main blockquote, main span, main h1, main h2, main h3 { overflow-wrap: anywhere; }
  main img, main svg, main canvas, main video { max-width: 100%; }
  main input, main select, main textarea, main button { max-width: 100%; }
  body > header, #__next > header, body > div > header, nav[aria-label="Breadcrumb"], section[aria-labelledby="reviews-heading"], footer { display: none !important; }
  button.fixed.bottom-5.right-5 { display: none !important; }
  button[aria-label="Open or drag Toolpact AI assistant"] { display: none !important; }
  button[aria-label="Open or drag Toolpact AI assistant"] + * { display: none !important; }
`;

function buildInjectedScript(isDarkMode: boolean): string {
  return `
  (function () {
    try {
      var themeMode = ${JSON.stringify(isDarkMode ? 'dark' : 'light')};
      try { window.localStorage.setItem('theme', themeMode); } catch (e) {}
      if (themeMode === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}

    var applyAppLayout = function () {
      if (!document.getElementById('toolspact-native-layout')) {
        var style = document.createElement('style');
        style.id = 'toolspact-native-layout';
        style.textContent = ${JSON.stringify(APP_WEBVIEW_CSS)};
        (document.head || document.documentElement).appendChild(style);
      }

      // Hide floating website assistant widget
      document.querySelectorAll('button[aria-label="Open or drag Toolpact AI assistant"]').forEach(function (button) {
        var wrapper = button.closest('.pointer-events-none.fixed') || button.parentElement;
        if (wrapper) wrapper.style.display = 'none';
      });

      // Safely hide non-interactive SEO / marketing prose blocks below the interactive workspace
      var mainEl = document.querySelector('main');
      if (mainEl) {
        var blocks = mainEl.querySelectorAll('section, article');
        blocks.forEach(function (block) {
          if (block.dataset.tpChecked === '1') return;
          var hasInteractive = block.querySelector('input, button, select, textarea, canvas, video, audio, [role="button"]');
          if (!hasInteractive) {
            var textLen = (block.innerText || '').trim().length;
            if (textLen > 180) {
              block.style.display = 'none';
            }
          }
          block.dataset.tpChecked = '1';
        });
      }
    };

    applyAppLayout();
    if (!window.__toolspactObserverInstalled) {
      window.__toolspactObserverInstalled = true;
      new MutationObserver(applyAppLayout).observe(document.documentElement, { childList: true, subtree: true });
    }

    // Native download bridge for blob: and data: downloads
    if (!window.__toolspactDownloadBridgeInstalled) {
      window.__toolspactDownloadBridgeInstalled = true;
      var blobRegistry = new Map();
      var origCreateObjectURL = URL.createObjectURL.bind(URL);
      URL.createObjectURL = function (obj) {
        var url = origCreateObjectURL(obj);
        try {
          if (obj instanceof Blob) blobRegistry.set(url, obj);
        } catch (e) {}
        return url;
      };

      function inferExtFromMime(mime) {
        if (!mime) return 'bin';
        var m = mime.toLowerCase();
        if (m.indexOf('png') !== -1) return 'png';
        if (m.indexOf('jpeg') !== -1 || m.indexOf('jpg') !== -1) return 'jpg';
        if (m.indexOf('webp') !== -1) return 'webp';
        if (m.indexOf('gif') !== -1) return 'gif';
        if (m.indexOf('pdf') !== -1) return 'pdf';
        if (m.indexOf('wordprocessingml') !== -1) return 'docx';
        if (m.indexOf('mp4') !== -1) return 'mp4';
        if (m.indexOf('webm') !== -1) return 'webm';
        if (m.indexOf('zip') !== -1) return 'zip';
        if (m.indexOf('svg') !== -1) return 'svg';
        if (m.indexOf('csv') !== -1) return 'csv';
        return 'bin';
      }

      function sendBlobToNative(blob, fileName) {
        var reader = new FileReader();
        reader.onloadend = function () {
          var dataUrl = reader.result;
          if (typeof dataUrl === 'string' && window.ReactNativeWebView) {
            var finalName = fileName && fileName.indexOf('.') !== -1
              ? fileName
              : (fileName || 'toolspact_export') + '.' + inferExtFromMime(blob.type);
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'download',
              fileName: finalName,
              dataUrl: dataUrl,
            }));
          }
        };
        reader.readAsDataURL(blob);
      }

      function interceptDownloadAnchor(anchor) {
        if (!anchor || !anchor.href) return false;
        var href = anchor.getAttribute('href') || anchor.href || '';
        var hasDownload = anchor.hasAttribute('download');
        if (!hasDownload && href.indexOf('blob:') !== 0 && href.indexOf('data:') !== 0) {
          return false;
        }
        var fileName = anchor.getAttribute('download') || 'toolspact_file';
        if (href.indexOf('data:') === 0) {
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'download',
              fileName: fileName,
              dataUrl: href,
            }));
          }
          return true;
        }
        if (href.indexOf('blob:') === 0) {
          var cachedBlob = blobRegistry.get(href);
          if (cachedBlob) {
            sendBlobToNative(cachedBlob, fileName);
            return true;
          }
          fetch(href)
            .then(function (res) { return res.blob(); })
            .then(function (blob) { sendBlobToNative(blob, fileName); })
            .catch(function (err) {
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'download_error',
                  message: String(err),
                }));
              }
            });
          return true;
        }
        return false;
      }

      var origAnchorClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        if (interceptDownloadAnchor(this)) return;
        return origAnchorClick.apply(this, arguments);
      };

      document.addEventListener('click', function (ev) {
        var target = ev.target && ev.target.closest ? ev.target.closest('a') : null;
        if (target && interceptDownloadAnchor(target)) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      }, true);
    }
  })();
  true;
`;
}

const hasEmbeddedWebView = Boolean(NativeModules.RNCWebViewModule);
const EmbeddedWebView = hasEmbeddedWebView ? require('react-native-webview').WebView : null;

export const WebToolView: React.FC<WebToolViewProps> = ({
  title,
  subtitle,
  url,
  loadingMessage = 'Loading tool workspace...',
  navigation,
}) => {
  const { theme, isDarkMode } = useApp();
  const webViewRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(hasEmbeddedWebView);
  const [progress, setProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastExport, setLastExport] = useState<{ dataUrl: string; fileName: string } | null>(null);

  const injectedScript = buildInjectedScript(isDarkMode);
  const openInBrowser = () => Linking.openURL(url).catch(() => undefined);

  const handleReload = () => {
    setLoadError(null);
    setIsLoading(true);
    setProgress(0);
    webViewRef.current?.reload?.();
  };

  const handleMessage = async (event: any) => {
    try {
      const payload = JSON.parse(event?.nativeEvent?.data || '{}');
      if (payload.type === 'download' && payload.dataUrl) {
        const fileName = payload.fileName || 'toolspact_export';
        setLastExport({ dataUrl: payload.dataUrl, fileName });
        setIsSaving(true);
        try {
          await downloadFileToDevice(payload.dataUrl, fileName);
        } finally {
          setIsSaving(false);
        }
      } else if (payload.type === 'download_error') {
        Alert.alert('Download Error', 'Could not capture the exported file. Try again or open in browser.');
      }
    } catch {
      // Ignore non-JSON messages from page scripts
    }
  };

  const handleShouldStartLoad = (request: any) => {
    const reqUrl: string = request?.url || '';
    if (
      reqUrl === url ||
      reqUrl.startsWith(url) ||
      reqUrl.startsWith('blob:') ||
      reqUrl.startsWith('data:') ||
      reqUrl.startsWith('about:')
    ) {
      return true;
    }
    // Keep the user inside this tool; open unrelated external links in browser if tapped
    if (reqUrl.startsWith('http://') || reqUrl.startsWith('https://')) {
      if (request?.navigationType === 'click') {
        Linking.openURL(reqUrl).catch(() => undefined);
        return false;
      }
    }
    return true;
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title={title}
        subtitle={subtitle}
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <View style={styles.headerActions}>
            {lastExport && (
              <TouchableOpacity
                onPress={() => shareFile(lastExport.dataUrl, lastExport.fileName, `Share ${lastExport.fileName}`)}
                style={styles.headerIconBtn}
                accessibilityLabel="Share last exported file"
              >
                <Icon name="share" size={19} color={theme.accent} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleReload} style={styles.headerIconBtn} accessibilityLabel="Reload tool">
              <Icon name="refresh" size={19} color={theme.accent} />
            </TouchableOpacity>
          </View>
        }
      />

      {progress > 0 && progress < 1 && (
        <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%`, backgroundColor: theme.accent }]} />
        </View>
      )}

      <View style={styles.webContainer}>
        {EmbeddedWebView ? (
          <EmbeddedWebView
            ref={webViewRef}
            source={{ uri: url }}
            style={[styles.webview, { backgroundColor: theme.background }]}
            originWhitelist={['https://*', 'http://*', 'blob:*', 'data:*']}
            javaScriptEnabled
            domStorageEnabled
            cacheEnabled
            allowFileAccess
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            androidLayerType="hardware"
            textZoom={100}
            scalesPageToFit={false}
            allowsFullscreenVideo
            setSupportMultipleWindows={false}
            injectedJavaScriptBeforeContentLoaded={injectedScript}
            injectedJavaScript={injectedScript}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            onLoadProgress={({ nativeEvent }: any) => setProgress(nativeEvent?.progress || 0)}
            onMessage={handleMessage}
            onLoadEnd={() => {
              setIsLoading(false);
              setProgress(1);
            }}
            onError={() => {
              setLoadError('Could not connect to ToolsPact. Check your internet connection and retry.');
              setIsLoading(false);
            }}
            onHttpError={(syntheticEvent: any) => {
              const statusCode = syntheticEvent?.nativeEvent?.statusCode;
              if (statusCode && statusCode >= 400) {
                setLoadError(`Tool page returned status ${statusCode}. Try reloading or opening in browser.`);
                setIsLoading(false);
              }
            }}
          />
        ) : (
          <View style={[styles.fallback, { backgroundColor: theme.background }]}>
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>{title}</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Open the ToolsPact web workflow to use this tool.
            </Text>
            <TouchableOpacity onPress={openInBrowser} style={[styles.openButton, { backgroundColor: theme.accent }]}>
              <Text style={styles.openButtonText}>Open {title}</Text>
            </TouchableOpacity>
          </View>
        )}

        {isLoading && (
          <View style={[styles.overlay, { backgroundColor: theme.background }]}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>Loading {title}</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>{loadingMessage}</Text>
          </View>
        )}

        {isSaving && (
          <View style={styles.savingBanner}>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <Text style={styles.savingText}>Saving file to your device...</Text>
          </View>
        )}

        {loadError && (
          <View style={[styles.overlay, { backgroundColor: theme.background }]}>
            <Text style={[styles.loadingTitle, { color: theme.textPrimary }]}>Unable to load tool</Text>
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>{loadError}</Text>
            <View style={styles.errorActions}>
              <TouchableOpacity onPress={handleReload} style={[styles.openButton, { backgroundColor: theme.accent }]}>
                <Text style={styles.openButtonText}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={openInBrowser}
                style={[styles.secondaryBtn, { borderColor: theme.border, backgroundColor: theme.card }]}
              >
                <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>Open in Browser</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerIconBtn: { padding: 8 },
  progressTrack: { height: 2.5, width: '100%' },
  progressFill: { height: '100%' },
  webContainer: { flex: 1 },
  webview: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  fallback: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  loadingTitle: { fontSize: 18, fontWeight: '800', marginTop: 18, textAlign: 'center' },
  loadingText: { fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: 'center' },
  errorActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
  openButton: { minHeight: 46, borderRadius: 13, paddingHorizontal: 20, justifyContent: 'center' },
  openButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  secondaryBtn: { minHeight: 46, borderRadius: 13, paddingHorizontal: 18, justifyContent: 'center', borderWidth: 1 },
  secondaryBtnText: { fontSize: 14, fontWeight: '700' },
  savingBanner: {
    position: 'absolute',
    bottom: 16,
    left: 20,
    right: 20,
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  savingText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
