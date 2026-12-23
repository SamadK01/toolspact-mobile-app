import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import { pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { enhanceImageNative, ProcessedImageResult } from '../../../utils/imageProcessor';

export const ImageEnhancerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [sharpenLevel, setSharpenLevel] = useState<'subtle' | 'balanced' | 'crisp'>('balanced');
  const [upscale2x, setUpscale2x] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedResult, setEnhancedResult] = useState<ProcessedImageResult | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setEnhancedResult(null);
      setShowOriginal(false);
    }
  };

  const enhanceImage = async () => {
    if (!selectedFile) return;
    setIsEnhancing(true);
    try {
      const amount = sharpenLevel === 'subtle' ? 0.25 : sharpenLevel === 'balanced' ? 0.5 : 0.8;
      const result = await enhanceImageNative(selectedFile.uri, 'enhance', amount, upscale2x);
      setEnhancedResult(result);
      setShowOriginal(false);
    } catch (e: any) {
      Alert.alert('Enhancement Error', e?.message || 'Could not enhance image.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSaveToDevice = async () => {
    if (!enhancedResult || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    await downloadFileToDevice(enhancedResult.uri, `enhanced_${base}.jpg`, 'image');
  };

  const handleShareImage = async () => {
    if (!enhancedResult || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    await shareFile(enhancedResult.uri, `enhanced_${base}.jpg`, 'Share Enhanced Image');
  };

  const previewUri = enhancedResult && !showOriginal ? enhancedResult.uri : selectedFile?.uri;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Smart Image Quality Enhancer"
        subtitle="Sharpen, auto-contrast & 2x upscale locally"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <StepIndicator
          steps={['Pick Photo', 'Enhance', 'Save']}
          currentStep={enhancedResult ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: previewUri }} style={styles.previewImage} resizeMode="cover" />
              {enhancedResult && (
                <View style={styles.compareRow}>
                  <TouchableOpacity
                    style={[
                      styles.compareChip,
                      !showOriginal
                        ? { backgroundColor: theme.accent }
                        : { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 },
                    ]}
                    onPress={() => setShowOriginal(false)}
                  >
                    <Text style={{ color: !showOriginal ? '#FFFFFF' : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                      Enhanced
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.compareChip,
                      showOriginal
                        ? { backgroundColor: theme.accent }
                        : { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 },
                    ]}
                    onPress={() => setShowOriginal(true)}
                  >
                    <Text style={{ color: showOriginal ? '#FFFFFF' : theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
                      Original
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                {enhancedResult
                  ? `Enhanced: ${enhancedResult.width}×${enhancedResult.height} · ${formatBytes(enhancedResult.size)}`
                  : `Original: ${formatBytes(selectedFile.size)}${selectedFile.width ? ` · ${selectedFile.width}×${selectedFile.height}` : ''}`}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="wand" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Image from Gallery</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to pick a photo for local sharpness, contrast & upscaling.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Sharpening Strength:</Text>
        <View style={styles.levelRow}>
          {(['subtle', 'balanced', 'crisp'] as const).map((lvl) => (
            <TouchableOpacity
              key={lvl}
              style={[
                styles.levelChip,
                sharpenLevel === lvl
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setSharpenLevel(lvl)}
            >
              <Text style={[styles.levelText, sharpenLevel === lvl ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
                {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.toggleRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.toggleTextWrap}>
            <Text style={[styles.toggleLabel, { color: theme.textPrimary }]}>2× Resolution Upscale</Text>
            <Text style={[styles.toggleSub, { color: theme.textSecondary }]}>
              Doubles image dimensions up to 3200px
            </Text>
          </View>
          <Switch
            value={upscale2x}
            onValueChange={setUpscale2x}
            trackColor={{ false: '#767577', true: theme.accent }}
            thumbColor="#FFFFFF"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile && !isEnhancing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={enhanceImage}
          disabled={!selectedFile || isEnhancing}
        >
          {isEnhancing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Enhancing Image...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? 'Enhance Image Quality' : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {enhancedResult && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ Enhanced ({enhancedResult.width} × {enhancedResult.height} px · {formatBytes(enhancedResult.size)})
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
                <Text style={styles.dualBtnText}>Share Photo</Text>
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
  previewImage: { width: '100%', height: 200, borderRadius: 12 },
  compareRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  compareChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14 },
  fileName: { fontSize: 15, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  levelChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 },
  levelText: { fontSize: 12, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 16 },
  toggleTextWrap: { flex: 1, marginRight: 10 },
  toggleLabel: { fontSize: 14, fontWeight: '700' },
  toggleSub: { fontSize: 12, marginTop: 2 },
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
