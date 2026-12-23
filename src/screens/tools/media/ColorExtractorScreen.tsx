import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { extractColorsNative, ExtractedColor } from '../../../utils/imageProcessor';

export const ColorExtractorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [swatches, setSwatches] = useState<ExtractedColor[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (!file) return;
    setSelectedFile(file);
    setIsExtracting(true);
    try {
      const extracted = await extractColorsNative(file.uri, 6);
      setSwatches(extracted);
    } catch (e: any) {
      Alert.alert('Extraction Error', e?.message || 'Could not extract colors from this image.');
    } finally {
      setIsExtracting(false);
    }
  };

  const copyColor = (hex: string) => {
    Clipboard.setString(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  const handleDownloadPalette = async () => {
    if (swatches.length === 0) return;
    const jsonStr = JSON.stringify(
      { source: selectedFile?.name || 'image', colors: swatches },
      null,
      2
    );
    await downloadFileToDevice(jsonStr, 'extracted_palette.json', 'document');
  };

  const handleSharePalette = async () => {
    if (swatches.length === 0) return;
    const jsonStr = JSON.stringify(
      { source: selectedFile?.name || 'image', colors: swatches },
      null,
      2
    );
    await shareFile(jsonStr, 'extracted_palette.json', 'Share Color Palette');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Color Palette & Eyedropper"
        subtitle="Extract real HEX / RGB / HSL swatches from photos"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} resizeMode="cover" />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]}>
                {selectedFile.name} ({formatBytes(selectedFile.size)})
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="palette" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Image to Inspect Colors</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to pick any photo from gallery to extract its real dominant color palette.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {isExtracting && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={theme.accent} />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Analyzing image pixels...
            </Text>
          </View>
        )}

        {swatches.length > 0 && (
          <>
            <View style={styles.paletteBar}>
              {swatches.map((s) => (
                <View key={s.hex} style={[styles.paletteSegment, { backgroundColor: s.hex }]} />
              ))}
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Extracted Color Swatches ({swatches.length}) — tap to copy HEX:
            </Text>

            {swatches.map((item, idx) => (
              <TouchableOpacity
                key={`${item.hex}-${idx}`}
                style={[styles.colorCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => copyColor(item.hex)}
              >
                <View style={[styles.colorBlock, { backgroundColor: item.hex }]} />
                <View style={styles.colorInfo}>
                  <View style={styles.swatchTitleRow}>
                    <Text style={[styles.colorName, { color: theme.textPrimary }]}>
                      {item.hex} · {item.percentage}%
                    </Text>
                    {item.contrast && (
                      <View style={[styles.contrastPill, { backgroundColor: theme.accentLight }]}>
                        <Text style={[styles.contrastText, { color: theme.accent }]}>{item.contrast}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[styles.colorHex, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.rgb}
                  </Text>
                  <Text style={[styles.colorHex, { color: theme.textMuted }]} numberOfLines={1}>
                    {item.hsl}
                  </Text>
                </View>
                <View style={styles.copyWrapper}>
                  <Icon
                    name={copiedHex === item.hex ? 'check' : 'copy'}
                    size={18}
                    color={copiedHex === item.hex ? theme.success : theme.accent}
                  />
                  <Text
                    style={[
                      styles.copyLabel,
                      { color: copiedHex === item.hex ? theme.success : theme.accent },
                    ]}
                  >
                    {copiedHex === item.hex ? 'Copied' : 'Copy'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownloadPalette}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download JSON</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: theme.accent }]}
                onPress={handleSharePalette}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share Palette</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 16 },
  placeholderWrap: { alignItems: 'center' },
  previewWrap: { alignItems: 'center', width: '100%' },
  previewImage: { width: '100%', height: 180, borderRadius: 12 },
  fileName: { fontSize: 14, fontWeight: '700' },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  loadingWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 10 },
  loadingText: { fontSize: 13, fontWeight: '600' },
  paletteBar: { flexDirection: 'row', height: 22, borderRadius: 10, overflow: 'hidden', marginBottom: 14 },
  paletteSegment: { flex: 1 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  colorCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  colorBlock: { width: 46, height: 46, borderRadius: 10 },
  colorInfo: { marginLeft: 12, flex: 1, minWidth: 0 },
  swatchTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  contrastPill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  contrastText: { fontSize: 10, fontWeight: '700' },
  colorName: { fontSize: 14, fontWeight: '700' },
  colorHex: { fontSize: 11, marginTop: 2, fontFamily: 'Courier' },
  copyWrapper: { flexDirection: 'row', alignItems: 'center' },
  copyLabel: { fontSize: 12, fontWeight: '600', marginLeft: 4 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, gap: 10 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
