import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import { pickVideo, pickMultipleVideos, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import {
  editVideoNative,
  formatDuration,
  getVideoInfoNative,
  mergeVideosNative,
  ProcessedVideoResult,
  VideoInfo,
} from '../../../utils/videoProcessor';

export const VideoEditorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [activeTab, setActiveTab] = useState<'crop' | 'trim' | 'merge'>('crop');
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [cropRatio, setCropRatio] = useState<'9:16' | '1:1' | '16:9' | '4:3'>('9:16');
  const [startSec, setStartSec] = useState('0');
  const [endSec, setEndSec] = useState('10');
  const [mergeClips, setMergeClips] = useState<PickedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessedVideoResult | null>(null);

  const handlePickSingleVideo = async () => {
    const file = await pickVideo();
    if (!file) return;
    setSelectedFile(file);
    setResult(null);
    setVideoInfo(null);
    try {
      const info = await getVideoInfoNative(file.uri);
      setVideoInfo(info);
      const totalSecs = Math.max(1, Math.floor(info.durationMs / 1000));
      setStartSec('0');
      setEndSec(String(totalSecs));
    } catch {
      setStartSec('0');
      setEndSec('10');
    }
  };

  const handleAddMergeClips = async () => {
    const clips = await pickMultipleVideos(6);
    if (clips.length > 0) {
      setMergeClips((prev) => [...prev, ...clips]);
      setResult(null);
    }
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    try {
      if (activeTab === 'crop') {
        if (!selectedFile) return;
        const out = await editVideoNative(selectedFile.uri, cropRatio, 0, 0);
        setResult(out);
      } else if (activeTab === 'trim') {
        if (!selectedFile) return;
        const maxDurationSec = videoInfo ? Math.max(1, Math.ceil(videoInfo.durationMs / 1000)) : 3600;
        const start = Math.max(0, Number(startSec) || 0);
        const end = Math.min(maxDurationSec, Number(endSec) || maxDurationSec);
        if (end <= start) {
          Alert.alert('Invalid Trim Range', 'End time must be greater than start time.');
          setIsProcessing(false);
          return;
        }
        const out = await editVideoNative(selectedFile.uri, 'original', start * 1000, end * 1000);
        setResult(out);
      } else {
        if (mergeClips.length < 2) {
          Alert.alert('Add More Clips', 'Pick at least 2 video clips to merge.');
          setIsProcessing(false);
          return;
        }
        const out = await mergeVideosNative(mergeClips.map((c) => c.uri));
        setResult(out);
      }
    } catch (e: any) {
      Alert.alert('Video Processing Error', e?.message || 'Could not process video.');
    } finally {
      setIsProcessing(false);
    }
  };

  const getOutputName = () => {
    if (activeTab === 'merge') return `merged_video_${Date.now()}.mp4`;
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'video';
    return `${activeTab}_${base}.mp4`;
  };

  const canRun = activeTab === 'merge' ? mergeClips.length >= 2 : Boolean(selectedFile);
  const maxSec = videoInfo ? Math.max(1, Math.floor(videoInfo.durationMs / 1000)) : 60;
  const trimLengthSec = Math.max(0, (Number(endSec) || 0) - (Number(startSec) || 0));

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Video Editor"
        subtitle="Crop, trim & merge MP4s offline on device"
        showBack
        onBack={() => navigation.goBack()}
      />

      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {([
          { id: 'crop', label: 'Crop' },
          { id: 'trim', label: 'Trim' },
          { id: 'merge', label: 'Merge' },
        ] as const).map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, activeTab === t.id && { backgroundColor: theme.accent }]}
            onPress={() => {
              setActiveTab(t.id);
              setResult(null);
            }}
          >
            <Text style={[styles.tabText, activeTab === t.id ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <StepIndicator
          steps={['Pick Video', activeTab === 'crop' ? 'Ratio' : activeTab === 'trim' ? 'Trim' : 'Order', 'Export']}
          currentStep={result ? 3 : canRun ? 2 : 1}
        />

        {activeTab !== 'merge' ? (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={handlePickSingleVideo}
            activeOpacity={0.8}
          >
            {selectedFile ? (
              <View style={styles.previewWrap}>
                <Icon name="scissors" size={36} color={theme.accent} />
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
                <Icon name="scissors" size={40} color={theme.accent} />
                <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Step 1: Select Video</Text>
                <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                  Pick a video from gallery to {activeTab === 'crop' ? 'crop aspect ratio' : 'trim start & end'} offline.
                </Text>
                <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                  <Text style={styles.primaryBtnText}>Pick Video</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        ) : (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="film" size={36} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Merge Multiple Clips</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              {mergeClips.length > 0
                ? `${mergeClips.length} clip(s) ready to combine sequentially`
                : 'Select 2 or more video clips to join into one smooth MP4.'}
            </Text>

            {mergeClips.map((clip, idx) => (
              <View key={`${clip.uri}-${idx}`} style={[styles.clipRow, { borderColor: theme.border }]}>
                <Text style={[styles.clipName, { color: theme.textPrimary }]} numberOfLines={1}>
                  {idx + 1}. {clip.name} ({formatBytes(clip.size)})
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setMergeClips((prev) => prev.filter((_, i) => i !== idx));
                    setResult(null);
                  }}
                  hitSlop={8}
                >
                  <Icon name="trash" size={16} color={theme.error} />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={[styles.addClipBtn, { borderColor: theme.accent }]} onPress={handleAddMergeClips}>
              <Text style={[styles.addClipText, { color: theme.accent }]}>+ Add Video Clip(s)</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'crop' && (
          <>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Target Aspect Ratio:</Text>
            <View style={styles.chipWrap}>
              {([
                { id: '9:16', label: '9:16 Reels/Shorts' },
                { id: '1:1', label: '1:1 Square' },
                { id: '16:9', label: '16:9 YouTube' },
                { id: '4:3', label: '4:3 Classic' },
              ] as const).map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={[
                    styles.chip,
                    cropRatio === r.id
                      ? { backgroundColor: theme.accent }
                      : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
                  ]}
                  onPress={() => {
                    setCropRatio(r.id);
                    setResult(null);
                  }}
                >
                  <Text style={[styles.chipText, cropRatio === r.id ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {activeTab === 'trim' && selectedFile && (
          <View style={[styles.trimCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Trim Timestamps (0s – {maxSec}s · Output: {trimLengthSec}s):
            </Text>
            <View style={styles.trimRow}>
              <View style={styles.trimField}>
                <Text style={[styles.trimSub, { color: theme.textSecondary }]}>Start (sec)</Text>
                <TextInput
                  style={[styles.trimInput, { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border }]}
                  value={startSec}
                  onChangeText={(v) => {
                    setStartSec(v.replace(/[^0-9.]/g, ''));
                    setResult(null);
                  }}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.trimField}>
                <Text style={[styles.trimSub, { color: theme.textSecondary }]}>End (sec)</Text>
                <TextInput
                  style={[styles.trimInput, { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border }]}
                  value={endSec}
                  onChangeText={(v) => {
                    setEndSec(v.replace(/[^0-9.]/g, ''));
                    setResult(null);
                  }}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.actionBtn,
            canRun && !isProcessing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={handleProcess}
          disabled={!canRun || isProcessing}
        >
          {isProcessing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Exporting Edited MP4...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, canRun ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {activeTab === 'crop'
                ? `Crop Video (${cropRatio})`
                : activeTab === 'trim'
                ? `Trim Video (${startSec}s → ${endSec}s)`
                : `Merge ${mergeClips.length} Clips`}
            </Text>
          )}
        </TouchableOpacity>

        {result && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ Ready: {formatBytes(result.size)}
                {result.width > 0 ? ` · ${result.width}×${result.height}` : ''}
                {result.durationMs > 0 ? ` · ${formatDuration(result.durationMs)}` : ''}
              </Text>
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
                onPress={() => shareFile(result.uri, getOutputName(), 'Share Edited Video')}
              >
                <Icon name="share" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Share
                </Text>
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
  tabBar: { flexDirection: 'row', marginHorizontal: 18, marginTop: 12, borderRadius: 12, borderWidth: 1, padding: 3 },
  tab: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 8 },
  tabText: { fontSize: 12.5, fontWeight: '700' },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 18, marginBottom: 16, alignItems: 'center' },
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
  clipRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: 10, borderRadius: 9, borderWidth: 1, marginBottom: 8 },
  clipName: { fontSize: 12.5, fontWeight: '600', flex: 1, marginRight: 8 },
  addClipBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 9, borderWidth: 1.5, marginTop: 4 },
  addClipText: { fontSize: 13, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chipText: { fontSize: 12, fontWeight: '600' },
  trimCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 16 },
  trimRow: { flexDirection: 'row', gap: 12 },
  trimField: { flex: 1 },
  trimSub: { fontSize: 11.5, fontWeight: '600', marginBottom: 5 },
  trimInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 42, fontSize: 15, fontWeight: '700' },
  actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 14 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  actionBtnText: { fontWeight: '700', fontSize: 14 },
  statusBox: { padding: 13, borderRadius: 12, borderWidth: 1, alignItems: 'center', marginBottom: 12 },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  dualActionRow: { flexDirection: 'row', gap: 10 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 10, borderRadius: 12, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
