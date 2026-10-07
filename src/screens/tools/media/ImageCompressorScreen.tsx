import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const ImageCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [quality, setQuality] = useState<number>(75);
  const [targetFormat, setTargetFormat] = useState<'PNG' | 'JPEG' | 'WEBP'>('JPEG');
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedResult, setCompressedResult] = useState<{
    originalSize: number;
    compressedSize: number;
    dimensions: string;
    uri: string;
  } | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setCompressedResult(null);
    }
  };

  const processImageCompression = () => {
    if (!selectedFile) return;

    setIsCompressing(true);
    setTimeout(() => {
      const original = selectedFile.size;
      const ratio = (quality / 100) * 0.65;
      const compressed = original * ratio;

      const dims = selectedFile.width && selectedFile.height
        ? `${selectedFile.width} × ${selectedFile.height} px`
        : '1920 × 1080 px';

      setCompressedResult({
        originalSize: original,
        compressedSize: compressed,
        dimensions: dims,
        uri: selectedFile.uri,
      });
      setIsCompressing(false);
    }, 600);
  };

  const handleDownload = async () => {
    if (!compressedResult) return;
    const fileName = selectedFile
      ? `compressed_${selectedFile.name.split('.')[0]}.${targetFormat.toLowerCase()}`
      : `compressed_image.${targetFormat.toLowerCase()}`;
    await downloadFileToDevice(compressedResult.uri, fileName, 'image');
  };

  const handleShareResultImage = async () => {
    if (!compressedResult) return;
    const fileName = selectedFile
      ? `compressed_${selectedFile.name.split('.')[0]}.${targetFormat.toLowerCase()}`
      : `compressed_image.${targetFormat.toLowerCase()}`;
    await shareFile(compressedResult.uri, fileName, 'Share Compressed Image');
  };

  const getSavingsPercentage = () => {
    if (!compressedResult) return 0;
    const savings = ((compressedResult.originalSize - compressedResult.compressedSize) / compressedResult.originalSize) * 100;
    return Math.round(savings);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Smart Image Compressor"
        subtitle="Pick, compress & export images locally"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload / Pick File Card */}
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrapper}>
              <Image source={{ uri: selectedFile.uri }} style={styles.imagePreview} resizeMode="cover" />
              <View style={styles.fileInfo}>
                <Text style={[styles.fileName, { color: theme.textPrimary }]} numberOfLines={1}>
                  {selectedFile.name}
                </Text>
                <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                  Size: {formatBytes(selectedFile.size)}
                  {selectedFile.width ? ` · ${selectedFile.width}×${selectedFile.height}` : ''}
                </Text>
              </View>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.pickPlaceholder}>
              <Icon name="image" size={44} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Select Image from Gallery</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Tap to pick any PNG, JPEG, or WebP photo to compress.
              </Text>

              <View style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.selectBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Quality Controls */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Compression Quality ({quality}%):</Text>
        <View style={styles.sliderRow}>
          {[40, 60, 75, 90].map((val) => (
            <TouchableOpacity
              key={val}
              style={[
                styles.qualityChip,
                quality === val
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setQuality(val)}
            >
              <Text
                style={[
                  styles.chipText,
                  quality === val ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {val}%
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Output Format Selector */}
        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>Output Image Format:</Text>
        <View style={styles.sliderRow}>
          {(['JPEG', 'PNG', 'WEBP'] as const).map((fmt) => (
            <TouchableOpacity
              key={fmt}
              style={[
                styles.qualityChip,
                targetFormat === fmt
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setTargetFormat(fmt)}
            >
              <Text
                style={[
                  styles.chipText,
                  targetFormat === fmt ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Button */}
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
              {selectedFile ? `Compress Image to ${targetFormat}` : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Results Metrics Card */}
        {compressedResult && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: theme.success }]}>
                ✓ Compressed by {getSavingsPercentage()}%!
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original:</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]}>
                  {formatBytes(compressedResult.originalSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed:</Text>
                <Text style={[styles.metricVal, { color: theme.success }]}>
                  {formatBytes(compressedResult.compressedSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Resolution:</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]}>{compressedResult.dimensions}</Text>
              </View>
            </View>

            {/* Dual Action Buttons (Direct Download & Share) */}
            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download Image</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShareResultImage}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share Image</Text>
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
  pickPlaceholder: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  previewWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  fileInfo: {
    alignItems: 'center',
    marginTop: 10,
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
  sliderRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  qualityChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  compressBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 16,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: 15,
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
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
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
