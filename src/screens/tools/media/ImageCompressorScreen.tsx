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
import { pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { compressImageNative } from '../../../utils/imageProcessor';

const MAX_RES_OPTIONS = [
  { label: 'Original', value: 4096 },
  { label: '1920px', value: 1920 },
  { label: '1280px', value: 1280 },
  { label: '800px', value: 800 },
];

export const ImageCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [quality, setQuality] = useState<number>(70);
  const [targetFormat, setTargetFormat] = useState<'PNG' | 'JPEG' | 'WEBP'>('JPEG');
  const [maxDimension, setMaxDimension] = useState<number>(4096);
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedResult, setCompressedResult] = useState<{
    originalSize: number;
    compressedSize: number;
    dimensions: string;
    uri: string;
    format: 'PNG' | 'JPEG' | 'WEBP';
  } | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setCompressedResult(null);
    }
  };

  const processImageCompression = async () => {
    if (!selectedFile) return;

    setIsCompressing(true);
    try {
      const output = await compressImageNative(selectedFile.uri, quality, targetFormat, maxDimension);
      const realOriginal = output.originalSize && output.originalSize > 0
        ? output.originalSize
        : selectedFile.size || output.size;

      setCompressedResult({
        originalSize: realOriginal,
        compressedSize: output.size,
        dimensions: `${output.width} × ${output.height}`,
        uri: output.uri,
        format: targetFormat,
      });
    } catch (e: any) {
      Alert.alert('Compression Error', e?.message || 'Could not compress image.');
    } finally {
      setIsCompressing(false);
    }
  };

  const extFor = (fmt: 'PNG' | 'JPEG' | 'WEBP') => (fmt === 'JPEG' ? 'jpg' : fmt.toLowerCase());

  const handleDownload = async () => {
    if (!compressedResult) return;
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'image';
    const fileName = `compressed_${base}.${extFor(compressedResult.format)}`;
    await downloadFileToDevice(compressedResult.uri, fileName, 'image');
  };

  const handleShareResultImage = async () => {
    if (!compressedResult) return;
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'image';
    const fileName = `compressed_${base}.${extFor(compressedResult.format)}`;
    await shareFile(compressedResult.uri, fileName, 'Share Compressed Image');
  };

  const savedBytes = compressedResult
    ? compressedResult.originalSize - compressedResult.compressedSize
    : 0;
  const savingsPct =
    compressedResult && compressedResult.originalSize > 0
      ? Number(((savedBytes / compressedResult.originalSize) * 100).toFixed(1))
      : 0;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Image Compressor"
        subtitle="Compress & resize photos cleanly offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepIndicator
          steps={['Pick Photo', 'Adjust', 'Save']}
          currentStep={compressedResult ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrapper}>
              <Image
                source={{ uri: compressedResult ? compressedResult.uri : selectedFile.uri }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <View style={styles.fileInfo}>
                <Text style={[styles.fileName, { color: theme.textPrimary }]} numberOfLines={1}>
                  {selectedFile.name}
                </Text>
                <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                  Original: {formatBytes(compressedResult?.originalSize || selectedFile.size)}
                  {selectedFile.width ? ` · ${selectedFile.width}×${selectedFile.height}` : ''}
                </Text>
              </View>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.pickPlaceholder}>
              <Icon name="image" size={42} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Step 1: Select Photo</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Pick any JPG, PNG, or WebP photo from your gallery to shrink its size.
              </Text>
              <View style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.selectBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>
          Quality ({quality}%){targetFormat === 'PNG' ? ' · PNG is lossless (use Resize below to shrink)' : ''}:
        </Text>
        <View style={styles.chipWrap}>
          {[25, 50, 70, 85].map((val) => (
            <TouchableOpacity
              key={val}
              style={[
                styles.chip,
                quality === val
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setQuality(val);
                setCompressedResult(null);
              }}
            >
              <Text style={[styles.chipText, quality === val ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                {val}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Output Format:</Text>
        <View style={styles.chipWrap}>
          {(['JPEG', 'WEBP', 'PNG'] as const).map((fmt) => (
            <TouchableOpacity
              key={fmt}
              style={[
                styles.chip,
                targetFormat === fmt
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setTargetFormat(fmt);
                setCompressedResult(null);
              }}
            >
              <Text style={[styles.chipText, targetFormat === fmt ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Max Resolution (Optional Resize):</Text>
        <View style={styles.chipWrap}>
          {MAX_RES_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.chip,
                maxDimension === opt.value
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setMaxDimension(opt.value);
                setCompressedResult(null);
              }}
            >
              <Text
                style={[
                  styles.chipText,
                  maxDimension === opt.value ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.compressBtn,
            selectedFile && !isCompressing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processImageCompression}
          disabled={!selectedFile || isCompressing}
        >
          {isCompressing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.compressBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Compressing Image...
              </Text>
            </View>
          ) : (
            <Text style={[styles.compressBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? `Compress to ${targetFormat}` : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {compressedResult && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: savedBytes >= 0 ? theme.success : theme.warning }]}>
                {savedBytes >= 0
                  ? `✓ Saved ${formatBytes(savedBytes)} (${savingsPct}% smaller)`
                  : `Output is ${formatBytes(Math.abs(savedBytes))} larger — try JPEG/WEBP`}
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original</Text>
                <Text
                  style={[styles.metricVal, { color: theme.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {formatBytes(compressedResult.originalSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed</Text>
                <Text
                  style={[styles.metricVal, { color: theme.success }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {formatBytes(compressedResult.compressedSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Size (px)</Text>
                <Text
                  style={[styles.metricVal, { color: theme.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {compressedResult.dimensions}
                </Text>
              </View>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Save Image
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: theme.accent }]}
                onPress={handleShareResultImage}
              >
                <Icon name="share" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Share
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  uploadBox: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 16 },
  pickPlaceholder: { alignItems: 'center', paddingVertical: 8 },
  previewWrapper: { alignItems: 'center', width: '100%' },
  imagePreview: { width: '100%', height: 190, borderRadius: 12 },
  fileInfo: { alignItems: 'center', marginTop: 10, width: '100%' },
  fileName: { fontSize: 14.5, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  uploadTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  uploadSubtitle: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  selectBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  selectBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chipText: { fontSize: 12.5, fontWeight: '600' },
  compressBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 4, marginBottom: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  compressBtnText: { fontWeight: '700', fontSize: 14 },
  metricsCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  metricsHeader: { alignItems: 'center', marginBottom: 12 },
  metricsTitle: { fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 6 },
  metricItem: { flex: 1, alignItems: 'center' },
  metricLabel: { fontSize: 11.5 },
  metricVal: { fontSize: 13.5, fontWeight: '700', marginTop: 4 },
  dualActionRow: { flexDirection: 'row', gap: 10 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 10, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
