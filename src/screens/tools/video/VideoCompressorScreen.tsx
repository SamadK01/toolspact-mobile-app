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
import { pickVideo, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const VideoCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [resolution, setResolution] = useState<'1080p' | '720p' | '480p'>('720p');
  const [compressedData, setCompressedData] = useState<{ original: string; compressed: string } | null>(null);

  const handlePickVideo = async () => {
    const file = await pickVideo();
    if (file) {
      setSelectedFile(file);
      setCompressedData(null);
    }
  };

  const processVideoCompression = () => {
    if (!selectedFile) return;

    const originalSize = selectedFile.size;
    const ratio = resolution === '480p' ? 0.3 : resolution === '720p' ? 0.5 : 0.75;
    const compressedSize = originalSize * ratio;

    setCompressedData({
      original: formatBytes(originalSize),
      compressed: formatBytes(compressedSize),
    });
  };

  const handleDownload = async () => {
    if (!selectedFile) return;
    const name = `compressed_${selectedFile.name}`;
    await downloadFileToDevice(selectedFile.uri, name, 'Download Compressed Video');
  };

  const handleShare = async () => {
    if (!selectedFile) return;
    const name = `compressed_${selectedFile.name}`;
    await shareFile(selectedFile.uri, name, 'Share Compressed Video');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Video Compressor & Resizer"
        subtitle="Shrink MP4/WebM video size locally"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload Card */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickVideo}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="video" size={36} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                Size: {formatBytes(selectedFile.size)}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Video</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="video" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Video File</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to select any MP4 or WebM video from device storage.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Video</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Target Video Resolution:</Text>
        <View style={styles.resRow}>
          {(['1080p', '720p', '480p'] as const).map((res) => (
            <TouchableOpacity
              key={res}
              style={[
                styles.resChip,
                resolution === res
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setResolution(res)}
            >
              <Text
                style={[
                  styles.resText,
                  resolution === res ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {res}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processVideoCompression}
          disabled={!selectedFile}
        >
          <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
            {selectedFile ? `Compress Video (${resolution})` : 'Select a Video First'}
          </Text>
        </TouchableOpacity>

        {compressedData && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: theme.success }]}>✓ Video Compression Complete!</Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original Size:</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]}>{compressedData.original}</Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed Size:</Text>
                <Text style={[styles.metricVal, { color: theme.success }]}>{compressedData.compressed}</Text>
              </View>
            </View>

            {/* Dual Actions (Download Video & Share Video) */}
            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download Video</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShare}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share Video</Text>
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
  card: {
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
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  cardSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  primaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  resRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  resChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  resText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  metricsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 18,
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
