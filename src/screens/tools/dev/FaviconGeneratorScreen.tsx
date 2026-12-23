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
import { generateFaviconIcoNative, GeneratedIcoResult } from '../../../utils/imageProcessor';

const ALL_SIZES = [16, 32, 48, 64, 128, 256];

export const FaviconGeneratorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<number[]>([16, 32, 48, 64, 128, 256]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [icoResult, setIcoResult] = useState<GeneratedIcoResult | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setIcoResult(null);
    }
  };

  const toggleSize = (sz: number) => {
    setIcoResult(null);
    setSelectedSizes((prev) => {
      if (prev.includes(sz)) {
        return prev.length > 1 ? prev.filter((item) => item !== sz) : prev;
      }
      return [...prev, sz].sort((a, b) => a - b);
    });
  };

  const generateFavicons = async () => {
    if (!selectedFile) return;
    setIsGenerating(true);
    try {
      const result = await generateFaviconIcoNative(selectedFile.uri, selectedSizes);
      setIcoResult(result);
    } catch (e: any) {
      Alert.alert('Favicon Error', e?.message || 'Could not generate favicon.ico.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!icoResult) return;
    await downloadFileToDevice(icoResult.uri, 'favicon.ico', 'document');
  };

  const handleShare = async () => {
    if (!icoResult) return;
    await shareFile(icoResult.uri, 'favicon.ico', 'Share favicon.ico');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Favicon / ICO Generator"
        subtitle="Build real multi-size favicon.ico files offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <StepIndicator
          steps={['Pick Logo', 'Sizes', 'Export .ICO']}
          currentStep={icoResult ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} resizeMode="contain" />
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
              <Icon name="app-window" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Source Image</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to pick a PNG or JPEG logo to pack into a real multi-resolution .ico file.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>
          Included ICO Layers (tap to toggle):
        </Text>
        <View style={styles.sizesWrap}>
          {ALL_SIZES.map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <TouchableOpacity
                key={sz}
                onPress={() => toggleSize(sz)}
                style={[
                  styles.sizeBadge,
                  active
                    ? { backgroundColor: theme.accent }
                    : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
                ]}
              >
                <Text style={[styles.sizeText, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                  {sz} × {sz} px
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile && !isGenerating
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={generateFavicons}
          disabled={!selectedFile || isGenerating}
        >
          {isGenerating ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.actionBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Building favicon.ico...
              </Text>
            </View>
          ) : (
            <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedFile ? `Generate favicon.ico (${selectedSizes.length} sizes)` : 'Select an Image First'}
            </Text>
          )}
        </TouchableOpacity>

        {icoResult && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ Built valid favicon.ico with {icoResult.count} embedded PNG layers ({formatBytes(icoResult.size)})
              </Text>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download .ICO</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShare}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share .ICO</Text>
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
  content: { padding: 20, paddingBottom: 32 },
  card: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 16 },
  placeholderWrap: { alignItems: 'center' },
  previewWrap: { alignItems: 'center', width: '100%' },
  previewImage: { width: 140, height: 140, borderRadius: 16 },
  fileName: { fontSize: 15, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 10, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  primaryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  sizesWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  sizeBadge: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, marginRight: 8, marginBottom: 8 },
  sizeText: { fontSize: 12, fontWeight: '700' },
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
