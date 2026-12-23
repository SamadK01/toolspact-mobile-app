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
import {
  cropAndRotateImageNative,
  CropAspectRatio,
  CropPosition,
  ProcessedImageResult,
} from '../../../utils/imageProcessor';

const RATIOS: { id: CropAspectRatio; label: string; ratioVal?: number }[] = [
  { id: '1:1', label: '1:1 Square', ratioVal: 1 },
  { id: '4:3', label: '4:3', ratioVal: 4 / 3 },
  { id: '3:4', label: '3:4 Portrait', ratioVal: 3 / 4 },
  { id: '16:9', label: '16:9 Wide', ratioVal: 16 / 9 },
  { id: '9:16', label: '9:16 Story', ratioVal: 9 / 16 },
  { id: 'free', label: 'Original' },
];

const POSITIONS: { id: CropPosition; label: string }[] = [
  { id: 'start', label: 'Top / Left' },
  { id: 'center', label: 'Center' },
  { id: 'end', label: 'Bottom / Right' },
];

export const ImageCropperScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [aspectRatio, setAspectRatio] = useState<CropAspectRatio>('1:1');
  const [cropPosition, setCropPosition] = useState<CropPosition>('center');
  const [rotation, setRotation] = useState<number>(0);
  const [flipHorizontal, setFlipHorizontal] = useState<boolean>(false);
  const [flipVertical, setFlipVertical] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [croppedResult, setCroppedResult] = useState<ProcessedImageResult | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setRotation(0);
      setFlipHorizontal(false);
      setFlipVertical(false);
      setCropPosition('center');
      setCroppedResult(null);
    }
  };

  const applyCropAndRotate = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    try {
      const result = await cropAndRotateImageNative(
        selectedFile.uri,
        aspectRatio,
        rotation,
        flipHorizontal,
        flipVertical,
        cropPosition
      );
      setCroppedResult(result);
    } catch (e: any) {
      Alert.alert('Crop Error', e?.message || 'Could not crop image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveToDevice = async () => {
    if (!croppedResult || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    await downloadFileToDevice(croppedResult.uri, `cropped_${base}.jpg`, 'image');
  };

  const handleShareImage = async () => {
    if (!croppedResult || !selectedFile) return;
    const base = selectedFile.name.replace(/\.[^/.]+$/, '');
    await shareFile(croppedResult.uri, `cropped_${base}.jpg`, 'Share Cropped Image');
  };

  const selectedRatioObj = RATIOS.find((r) => r.id === aspectRatio);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Image Crop & Rotate"
        subtitle="Cut aspect ratios, align crop, rotate & flip"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <StepIndicator
          steps={['Pick Photo', 'Crop & Turn', 'Save']}
          currentStep={croppedResult ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.85}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <View style={[styles.previewStage, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                <Image
                  source={{ uri: croppedResult ? croppedResult.uri : selectedFile.uri }}
                  style={[
                    styles.previewImage,
                    !croppedResult && {
                      transform: [
                        { rotate: `${rotation}deg` },
                        { scaleX: flipHorizontal ? -1 : 1 },
                        { scaleY: flipVertical ? -1 : 1 },
                      ],
                    },
                  ]}
                  resizeMode="contain"
                />
                {!croppedResult && selectedRatioObj?.ratioVal && (
                  <View pointerEvents="none" style={styles.guideOverlay}>
                    <View
                      style={[
                        styles.guideBox,
                        {
                          borderColor: theme.accent,
                          aspectRatio: selectedRatioObj.ratioVal,
                          maxHeight: '86%',
                          maxWidth: '86%',
                        },
                      ]}
                    />
                  </View>
                )}
              </View>

              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 10 }]} numberOfLines={1}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                {croppedResult
                  ? `Cropped: ${croppedResult.width}×${croppedResult.height} px · ${formatBytes(croppedResult.size)}`
                  : `Original: ${formatBytes(selectedFile.size)}${selectedFile.width ? ` · ${selectedFile.width}×${selectedFile.height} px` : ''}`}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="crop" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Step 1: Select Photo</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Pick an image to crop cleanly, choose cut alignment, rotate or flip.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Crop Ratio:</Text>
        <View style={styles.chipWrap}>
          {RATIOS.map((ratio) => (
            <TouchableOpacity
              key={ratio.id}
              style={[
                styles.ratioChip,
                aspectRatio === ratio.id
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setAspectRatio(ratio.id);
                setCroppedResult(null);
              }}
            >
              <Text
                style={[
                  styles.ratioText,
                  aspectRatio === ratio.id ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {ratio.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {aspectRatio !== 'free' && (
          <>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Crop Focus Position:</Text>
            <View style={styles.chipWrap}>
              {POSITIONS.map((pos) => (
                <TouchableOpacity
                  key={pos.id}
                  style={[
                    styles.ratioChip,
                    cropPosition === pos.id
                      ? { backgroundColor: theme.accent }
                      : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
                  ]}
                  onPress={() => {
                    setCropPosition(pos.id);
                    setCroppedResult(null);
                  }}
                >
                  <Text
                    style={[
                      styles.ratioText,
                      cropPosition === pos.id ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                    ]}
                  >
                    {pos.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.label, { color: theme.textSecondary }]}>Rotate & Flip:</Text>
        <View style={styles.transformRow}>
          <TouchableOpacity
            style={[styles.transformBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => {
              setRotation((prev) => (prev + 90) % 360);
              setCroppedResult(null);
            }}
          >
            <Icon name="refresh" size={15} color={theme.accent} />
            <Text style={[styles.rotateBtnText, { color: theme.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
              Rotate {rotation}°
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.transformBtn,
              flipHorizontal
                ? { backgroundColor: theme.accentLight, borderColor: theme.accent }
                : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            onPress={() => {
              setFlipHorizontal((prev) => !prev);
              setCroppedResult(null);
            }}
          >
            <Text
              style={[styles.rotateBtnText, { color: flipHorizontal ? theme.accent : theme.textPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Flip H
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.transformBtn,
              flipVertical
                ? { backgroundColor: theme.accentLight, borderColor: theme.accent }
                : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
            onPress={() => {
              setFlipVertical((prev) => !prev);
              setCroppedResult(null);
            }}
          >
            <Text
              style={[styles.rotateBtnText, { color: flipVertical ? theme.accent : theme.textPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              Flip V
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile && !isProcessing
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={applyCropAndRotate}
          disabled={!selectedFile || isProcessing}
        >
          {isProcessing ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Applying Crop...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile
                ? `Apply ${aspectRatio === 'free' ? 'Rotate / Flip' : `Crop (${aspectRatio})`}`
                : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {croppedResult && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ {croppedResult.originalWidth && croppedResult.originalHeight
                  ? `${croppedResult.originalWidth}×${croppedResult.originalHeight} → `
                  : ''}
                {croppedResult.width}×{croppedResult.height} px ({formatBytes(croppedResult.size)})
              </Text>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
                onPress={handleSaveToDevice}
              >
                <Icon name="download" size={17} color="#FFFFFF" />
                <Text style={styles.dualBtnText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
                  Save Photo
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, { backgroundColor: theme.accent }]}
                onPress={handleShareImage}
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
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  placeholderWrap: { alignItems: 'center', paddingVertical: 8 },
  previewWrap: { alignItems: 'center', width: '100%' },
  previewStage: { width: '100%', height: 220, borderRadius: 12, borderWidth: 1, overflow: 'hidden', position: 'relative', alignItems: 'center', justifyContent: 'center' },
  previewImage: { width: '100%', height: '100%' },
  guideOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 12 },
  guideBox: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 6, width: '75%' },
  fileName: { fontSize: 14.5, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 14 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  ratioChip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 16 },
  ratioText: { fontSize: 12, fontWeight: '600' },
  transformRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  transformBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 11, paddingHorizontal: 8, borderRadius: 12, borderWidth: 1 },
  rotateBtnText: { fontSize: 12.5, fontWeight: '600' },
  actionBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 14 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  actionBtnText: { fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, paddingHorizontal: 10, borderRadius: 12, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  statusBox: { padding: 13, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
