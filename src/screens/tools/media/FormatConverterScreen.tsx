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
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import { pickImage, PickedFile, formatBytes, readFileAsBase64, writeTextToCache } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { compressImageNative } from '../../../utils/imageProcessor';

type TargetFormat = 'PNG' | 'JPEG' | 'WEBP' | 'SVG';

export const FormatConverterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [targetFmt, setTargetFmt] = useState<TargetFormat>('PNG');
  const [isConverting, setIsConverting] = useState(false);
  const [convertedOutput, setConvertedOutput] = useState<{
    uri: string;
    size: number;
    format: TargetFormat;
    dimensions: string;
  } | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setConvertedOutput(null);
    }
  };

  const processFormatConversion = async () => {
    if (!selectedFile) return;
    setIsConverting(true);
    try {
      if (targetFmt === 'SVG') {
        const pngOut = await compressImageNative(selectedFile.uri, 95, 'PNG');
        const b64 = await readFileAsBase64(pngOut.uri);
        const svgMarkup = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${pngOut.width}" height="${pngOut.height}" viewBox="0 0 ${pngOut.width} ${pngOut.height}">\n  <image width="${pngOut.width}" height="${pngOut.height}" href="data:image/png;base64,${b64}" />\n</svg>`;
        const saved = await writeTextToCache(svgMarkup, 'converted.svg');
        setConvertedOutput({
          uri: saved.uri,
          size: saved.size,
          format: 'SVG',
          dimensions: `${pngOut.width} × ${pngOut.height} px`,
        });
      } else {
        const out = await compressImageNative(selectedFile.uri, 92, targetFmt);
        setConvertedOutput({
          uri: out.uri,
          size: out.size,
          format: targetFmt,
          dimensions: `${out.width} × ${out.height} px`,
        });
      }
    } catch (e: any) {
      Alert.alert('Conversion Error', e?.message || 'Could not convert image format.');
    } finally {
      setIsConverting(false);
    }
  };

  const extFor = (fmt: TargetFormat) => (fmt === 'JPEG' ? 'jpg' : fmt.toLowerCase());

  const handleSaveToDevice = async () => {
    if (!convertedOutput || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    const name = `converted_${base}.${extFor(convertedOutput.format)}`;
    await downloadFileToDevice(
      convertedOutput.uri,
      name,
      convertedOutput.format === 'SVG' ? 'document' : 'image'
    );
  };

  const handleShareImage = async () => {
    if (!convertedOutput || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    const name = `converted_${base}.${extFor(convertedOutput.format)}`;
    await shareFile(convertedOutput.uri, name, 'Share Converted Image');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Image Format Converter"
        subtitle="Convert between PNG, JPEG, WebP & SVG offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <StepIndicator
          steps={['Pick Photo', 'Format', 'Save']}
          currentStep={convertedOutput ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} resizeMode="cover" />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                Size: {formatBytes(selectedFile.size)}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="layers" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Image from Gallery</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to select any image file for real format conversion.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Target Image Format:</Text>
        <View style={styles.formatRow}>
          {(['PNG', 'JPEG', 'WEBP', 'SVG'] as const).map((fmt) => (
            <TouchableOpacity
              key={fmt}
              style={[
                styles.fmtChip,
                targetFmt === fmt
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setTargetFmt(fmt)}
            >
              <Text style={[styles.fmtText, targetFmt === fmt ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile && !isConverting
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processFormatConversion}
          disabled={!selectedFile || isConverting}
        >
          {isConverting ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Converting to {targetFmt}...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? `Convert to ${targetFmt}` : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {convertedOutput && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ Converted to .{extFor(convertedOutput.format)} ({formatBytes(convertedOutput.size)} · {convertedOutput.dimensions})
              </Text>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleSaveToDevice}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Save to Device</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShareImage}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share File</Text>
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
  fileName: { fontSize: 15, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  formatRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  fmtChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  fmtText: { fontSize: 12, fontWeight: '600' },
  actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  actionBtnText: { fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  statusBox: { padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
