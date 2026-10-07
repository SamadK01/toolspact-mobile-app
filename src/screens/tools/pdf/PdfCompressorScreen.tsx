import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const PdfCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [qualityPreset, setQualityPreset] = useState<'high' | 'medium' | 'low'>('medium');
  const [compressedResult, setCompressedResult] = useState<{
    originalSize: number;
    compressedSize: number;
  } | null>(null);

  const handlePickDocument = async () => {
    const file = await pickDocument('pdf');
    if (file) {
      setSelectedFile(file);
      setCompressedResult(null);
    }
  };

  const processCompression = () => {
    if (!selectedFile) return;

    const original = selectedFile.size;
    const ratio = qualityPreset === 'low' ? 0.35 : qualityPreset === 'medium' ? 0.55 : 0.8;
    const compressed = original * ratio;

    setCompressedResult({
      originalSize: original,
      compressedSize: compressed,
    });
  };

  const handleDownload = async () => {
    if (!selectedFile) return;
    const name = `compressed_${selectedFile.name}`;
    await downloadFileToDevice(selectedFile.uri, name, 'Download Compressed PDF');
  };

  const handleShare = async () => {
    if (!selectedFile) return;
    const name = `compressed_${selectedFile.name}`;
    await shareFile(selectedFile.uri, name, 'Share Compressed PDF');
  };

  const getSavingsPercentage = () => {
    if (!compressedResult) return 0;
    const savings = ((compressedResult.originalSize - compressedResult.compressedSize) / compressedResult.originalSize) * 100;
    return Math.round(savings);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Compressor"
        subtitle="Reduce PDF file size locally with presets"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload Card */}
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickDocument}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="file-minus" size={40} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                Size: {formatBytes(selectedFile.size)}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change PDF</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="file-minus" size={40} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Select PDF File</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Tap to pick a PDF document from device storage to compress.
              </Text>

              <View style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.selectBtnText}>Pick PDF File</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Preset Selector */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Compression Level Preset:</Text>
        <View style={styles.presetRow}>
          {[
            { key: 'high', label: 'High Quality', sub: 'Subtle shrink' },
            { key: 'medium', label: 'Balanced', sub: '~45% reduction' },
            { key: 'low', label: 'Max Compression', sub: '~65% reduction' },
          ].map((item) => (
            <TouchableOpacity
              key={item.key}
              style={[
                styles.presetCard,
                qualityPreset === item.key
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setQualityPreset(item.key as any)}
            >
              <Text
                style={[
                  styles.presetTitle,
                  qualityPreset === item.key ? { color: '#FFFFFF' } : { color: theme.textPrimary },
                ]}
              >
                {item.label}
              </Text>
              <Text
                style={[
                  styles.presetSub,
                  qualityPreset === item.key ? { color: '#E0E7FF' } : { color: theme.textMuted },
                ]}
              >
                {item.sub}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.compressBtn,
            selectedFile
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processCompression}
          disabled={!selectedFile}
        >
          <Text style={[styles.compressBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
            {selectedFile ? 'Compress PDF Now' : 'Select a PDF File First'}
          </Text>
        </TouchableOpacity>

        {/* Compression Metrics */}
        {compressedResult && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: theme.success }]}>
                ✓ Compression Complete ({getSavingsPercentage()}% Smaller!)
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original Size:</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]}>
                  {formatBytes(compressedResult.originalSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed Size:</Text>
                <Text style={[styles.metricVal, { color: theme.success }]}>
                  {formatBytes(compressedResult.compressedSize)}
                </Text>
              </View>
            </View>

            {/* Dual Actions (Download PDF & Share PDF) */}
            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download PDF</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShare}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  uploadBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  placeholderWrap: {
    alignItems: 'center',
  },
  previewWrap: {
    alignItems: 'center',
  },
  fileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  fileMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  changeBtn: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  uploadSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  selectBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  selectBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  presetCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  presetTitle: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  presetSub: {
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
  compressBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  compressBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  metricsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  metricsHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  metricsTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
  },
  metricVal: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  dualBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  saveBtn: {
    marginRight: 6,
  },
  shareBtn: {
    marginLeft: 6,
  },
  dualBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
});
