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
import { pickVideo, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import {
  compressVideoNative,
  formatDuration,
  getVideoInfoNative,
  ProcessedVideoResult,
  VideoInfo,
} from '../../../utils/videoProcessor';

export const VideoCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [resolution, setResolution] = useState<'480p' | '720p' | '1080p'>('720p');
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [isCompressing, setIsCompressing] = useState(false);
  const [result, setResult] = useState<ProcessedVideoResult | null>(null);

  const handlePickVideo = async () => {
    const file = await pickVideo();
    if (!file) return;
    setSelectedFile(file);
    setResult(null);
    setVideoInfo(null);
    try {
      const info = await getVideoInfoNative(file.uri);
      setVideoInfo(info);
    } catch {
      // Optional metadata fallback
    }
  };

  const processVideoCompression = async () => {
    if (!selectedFile) return;
    setIsCompressing(true);
    try {
      const compressed = await compressVideoNative(selectedFile.uri, resolution, quality);
      setResult(compressed);
    } catch (e: any) {
      Alert.alert('Video Compression Error', e?.message || 'Could not compress this video.');
    } finally {
      setIsCompressing(false);
    }
  };

  const getOutputName = () => {
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'video';
    return `compressed_${resolution}_${base}.mp4`;
  };

  const savedBytes = result ? result.originalSize - result.size : 0;
  const savingsPct =
    result && result.originalSize > 0
      ? Number(((savedBytes / result.originalSize) * 100).toFixed(1))
      : 0;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Video Compressor"
        subtitle="Hardware-accelerated offline MP4 shrinking"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepIndicator
          steps={['Pick Video', 'Quality', 'Save']}
          currentStep={result ? 3 : selectedFile ? 2 : 1}
        />

        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickVideo}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="video" size={38} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]} numberOfLines={1}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                {formatBytes(videoInfo?.size || selectedFile.size)}
                {videoInfo && videoInfo.width > 0 ? ` · ${videoInfo.width}×${videoInfo.height}` : ''}
                {videoInfo && videoInfo.durationMs > 0 ? ` · ${formatDuration(videoInfo.durationMs)}` : ''}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Video</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="video" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Step 1: Select Video</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Pick any MP4 or mobile video to compress offline using Android hardware encoding.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Video</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Target Resolution:</Text>
        <View style={styles.chipWrap}>
          {(['480p', '720p', '1080p'] as const).map((res) => (
            <TouchableOpacity
              key={res}
              style={[
                styles.chip,
                resolution === res
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setResolution(res);
                setResult(null);
              }}
            >
              <Text style={[styles.chipText, resolution === res ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                {res}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Compression Strength:</Text>
        <View style={styles.presetRow}>
          {[
            { key: 'low', label: 'Max Shrink', sub: 'Smallest MP4' },
            { key: 'medium', label: 'Balanced', sub: 'WhatsApp style' },
            { key: 'high', label: 'High Quality', sub: 'Sharp detail' },
          ].map((opt) => {
            const active = quality === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.presetCard,
                  active
                    ? { backgroundColor: theme.accent, borderColor: theme.accent }
                    : { backgroundColor: theme.card, borderColor: theme.border },
                ]}
                onPress={() => {
                  setQuality(opt.key as any);
                  setResult(null);
                }}
              >
                <Text
                  style={[styles.presetTitle, { color: active ? '#FFFFFF' : theme.textPrimary }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {opt.label}
                </Text>
                <Text style={[styles.presetSub, { color: active ? '#E0E7FF' : theme.textMuted }]} numberOfLines={1}>
                  {opt.sub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile && !isCompressing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processVideoCompression}
          disabled={!selectedFile || isCompressing}
        >
          {isCompressing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Encoding {resolution} MP4...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? `Compress Video (${resolution})` : 'Select a Video First'}
            </Text>
          )}
        </TouchableOpacity>

        {result && (
          <View style={[styles.metricsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.metricsHeader}>
              <Text style={[styles.metricsTitle, { color: savedBytes >= 0 ? theme.success : theme.warning }]}>
                {savedBytes >= 0
                  ? `✓ Saved ${formatBytes(savedBytes)} (${savingsPct}% smaller)`
                  : `Encoded ${resolution} MP4 (${formatBytes(result.size)})`}
              </Text>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Original</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit>
                  {formatBytes(result.originalSize)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Compressed</Text>
                <Text style={[styles.metricVal, { color: theme.success }]} numberOfLines={1} adjustsFontSizeToFit>
                  {formatBytes(result.size)}
                </Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Output</Text>
                <Text style={[styles.metricVal, { color: theme.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit>
                  {result.width > 0 ? `${result.width}×${result.height}` : resolution}
                </Text>
              </View>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
                onPress={() => downloadFileToDevice(result.uri, getOutputName(), 'video')}
              >
                <Icon name="download" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Save Video
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: theme.accent }]}
                onPress={() => shareFile(result.uri, getOutputName(), 'Share Compressed Video')}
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
  card: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 16 },
  placeholderWrap: { alignItems: 'center' },
  previewWrap: { alignItems: 'center', width: '100%' },
  fileName: { fontSize: 15, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 3 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 16 },
  chipText: { fontSize: 12.5, fontWeight: '700' },
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  presetCard: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 13, borderWidth: 1, alignItems: 'center' },
  presetTitle: { fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  presetSub: { fontSize: 10.5, marginTop: 2, textAlign: 'center' },
  actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  actionBtnText: { fontWeight: '700', fontSize: 14 },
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
