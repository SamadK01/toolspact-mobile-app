import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { compressPdfNative, CompressedPdfResult } from '../../../utils/pdfProcessor';

export const PdfCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [qualityPreset, setQualityPreset] = useState<'high' | 'medium' | 'low'>('medium');
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedResult, setCompressedResult] = useState<CompressedPdfResult | null>(null);

  const handlePickDocument = async () => {
    const file = await pickDocument('pdf');
    if (file) {
      setSelectedFile(file);
      setCompressedResult(null);
    }
  };

  const processCompression = async () => {
    if (!selectedFile) return;
    setIsCompressing(true);
    try {
      const result = await compressPdfNative(selectedFile.uri, qualityPreset);
      setCompressedResult(result);
    } catch (e: any) {
      Alert.alert('PDF Compression Error', e?.message || 'Could not compress this PDF.');
    } finally {
      setIsCompressing(false);
    }
  };

  const getOutputName = () => {
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'document';
    return `compressed_${base}.pdf`;
  };

  const savedBytes = compressedResult
    ? compressedResult.originalSize - compressedResult.size
    : 0;
  const savingsPct =
    compressedResult && compressedResult.originalSize > 0
      ? Number(((savedBytes / compressedResult.originalSize) * 100).toFixed(1))
      : 0;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Compressor"
        subtitle="Shrink PDF file sizes 100% offline on device"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepIndicator
          steps={['Pick PDF', 'Preset', 'Save']}
          currentStep={compressedResult ? 3 : selectedFile ? 2 : 1}
        />

        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickDocument}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="file-minus" size={38} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]} numberOfLines={1}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                Original: {formatBytes(compressedResult?.originalSize || selectedFile.size)}
                {compressedResult ? ` · ${compressedResult.pageCount} page(s)` : ''}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change PDF</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="file-minus" size={40} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Step 1: Select PDF File</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Pick any PDF document from storage to compress locally with zero upload.
              </Text>
              <View style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.selectBtnText}>Pick PDF File</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Compression Level:</Text>
        <View style={styles.presetRow}>
          {[
            { key: 'high', label: 'High Quality', sub: 'Crisp pages' },
            { key: 'medium', label: 'Balanced', sub: 'Best mix' },
            { key: 'low', label: 'Max Shrink', sub: 'Smallest file' },
          ].map((item) => {
            const active = qualityPreset === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.presetCard,
                  active
                    ? { backgroundColor: theme.accent, borderColor: theme.accent }
                    : { backgroundColor: theme.card, borderColor: theme.border },
                ]}
                onPress={() => {
                  setQualityPreset(item.key as any);
                  setCompressedResult(null);
                }}
              >
                <Text
                  style={[styles.presetTitle, { color: active ? '#FFFFFF' : theme.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {item.label}
                </Text>
                <Text
                  style={[styles.presetSub, { color: active ? '#E0E7FF' : theme.textMuted }]}
                  numberOfLines={1}
                >
                  {item.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[
            styles.compressBtn,
            selectedFile && !isCompressing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processCompression}
          disabled={!selectedFile || isCompressing}
        >
          {isCompressing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.compressBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Compressing PDF Pages...
              </Text>
            </View>
          ) : (
            <Text style={[styles.compressBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? 'Compress PDF Offline' : 'Select a PDF First'}
            </Text>
          )}
        </TouchableOpacity>

        {compressedResult && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: savedBytes >= 0 ? theme.success : theme.warning }]}>
                {savedBytes >= 0
                  ? `✓ Saved ${formatBytes(savedBytes)} (${savingsPct}% smaller)`
                  : 'PDF is already tiny text-only — try Max Shrink for image-heavy PDFs'}
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit>
                  {formatBytes(compressedResult.originalSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed</Text>
                <Text style={[styles.metricVal, { color: theme.success }]} numberOfLines={1} adjustsFontSizeToFit>
                  {formatBytes(compressedResult.size)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Pages</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]}>
                  {compressedResult.pageCount}
                </Text>
              </View>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
                onPress={() => downloadFileToDevice(compressedResult.uri, getOutputName(), 'document')}
              >
                <Icon name="download" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Save PDF
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: theme.accent }]}
                onPress={() => shareFile(compressedResult.uri, getOutputName(), 'Share Compressed PDF')}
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
  uploadBox: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 16 },
  placeholderWrap: { alignItems: 'center' },
  previewWrap: { alignItems: 'center', width: '100%' },
  fileName: { fontSize: 15, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 3 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  uploadTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  uploadSubtitle: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  selectBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  selectBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  presetCard: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 13, borderWidth: 1, alignItems: 'center' },
  presetTitle: { fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  presetSub: { fontSize: 10.5, marginTop: 2, textAlign: 'center' },
  compressBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  compressBtnText: { fontWeight: '700', fontSize: 14 },
  metricsCard: { borderRadius: 15, borderWidth: 1, padding: 16 },
  metricsHeader: { alignItems: 'center', marginBottom: 12 },
  metricsTitle: { fontSize: 13.5, fontWeight: '700', textAlign: 'center' },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 6 },
  metricItem: { flex: 1, alignItems: 'center' },
  metricLabel: { fontSize: 11.5 },
  metricVal: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  dualActionRow: { flexDirection: 'row', gap: 10 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 10, borderRadius: 11, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
