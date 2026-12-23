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
import { PDFDocument } from 'pdf-lib';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import {
  capturePhoto,
  pickImage,
  PickedFile,
  formatBytes,
  readFileAsBase64,
  writeBase64ToCache,
} from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { enhanceImageNative, ProcessedImageResult } from '../../../utils/imageProcessor';

export const DocScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedImage, setSelectedImage] = useState<PickedFile | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'bw' | 'grayscale' | 'vibrant' | 'none'>('bw');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<ProcessedImageResult | null>(null);
  const [pdfResult, setPdfResult] = useState<{ uri: string; size: number } | null>(null);

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedImage(file);
      setScannedResult(null);
      setPdfResult(null);
    }
  };

  const handleCapture = async () => {
    const file = await capturePhoto();
    if (file) {
      setSelectedImage(file);
      setScannedResult(null);
      setPdfResult(null);
    }
  };

  const applyScanFilter = async () => {
    if (!selectedImage) return;
    setIsScanning(true);
    try {
      const processed = await enhanceImageNative(
        selectedImage.uri,
        selectedFilter,
        selectedFilter === 'none' ? 0 : 0.45,
        false
      );
      setScannedResult(processed);

      // Build a real single-page A4 PDF containing the scanned image
      const b64 = await readFileAsBase64(processed.uri);
      const pdfDoc = await PDFDocument.create();
      const jpgImage = await pdfDoc.embedJpg(b64);
      const pageW = 595;
      const pageH = 842;
      const margin = 24;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const scale = Math.min(maxW / jpgImage.width, maxH / jpgImage.height);
      const drawW = jpgImage.width * scale;
      const drawH = jpgImage.height * scale;

      const page = pdfDoc.addPage([pageW, pageH]);
      page.drawImage(jpgImage, {
        x: (pageW - drawW) / 2,
        y: (pageH - drawH) / 2,
        width: drawW,
        height: drawH,
      });

      const pdfBase64 = await pdfDoc.saveAsBase64();
      const savedPdf = await writeBase64ToCache(pdfBase64, 'scanned_document.pdf');
      setPdfResult(savedPdf);
    } catch (e: any) {
      Alert.alert('Scan Error', e?.message || 'Could not process document scan.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!pdfResult) return;
    await downloadFileToDevice(pdfResult.uri, `scanned_${Date.now()}.pdf`, 'document');
  };

  const handleDownloadImage = async () => {
    if (!scannedResult) return;
    await downloadFileToDevice(scannedResult.uri, `scanned_${Date.now()}.jpg`, 'image');
  };

  const handleSharePdf = async () => {
    if (!pdfResult) return;
    await shareFile(pdfResult.uri, 'scanned_document.pdf', 'Share Scanned PDF');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Smart Document Scanner"
        subtitle="Capture or pick receipts & export filtered PDF"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <StepIndicator
          steps={['Capture', 'Filter', 'Save PDF']}
          currentStep={pdfResult ? 3 : selectedImage ? 2 : 1}
        />
        <View style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {selectedImage ? (
            <View style={styles.previewWrap}>
              <Image
                source={{ uri: scannedResult ? scannedResult.uri : selectedImage.uri }}
                style={styles.imagePreview}
                resizeMode="contain"
              />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]}>
                {selectedImage.name} ({formatBytes(scannedResult ? scannedResult.size : selectedImage.size)})
              </Text>
              <View style={styles.sourceBtnsRow}>
                <TouchableOpacity onPress={handleCapture} style={[styles.changeBtn, { borderColor: theme.border }]}>
                  <Text style={[styles.changeBtnText, { color: theme.accent }]}>Retake Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handlePickImage} style={[styles.changeBtn, { borderColor: theme.border }]}>
                  <Text style={[styles.changeBtnText, { color: theme.accent }]}>Pick Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.pickPlaceholder}>
              <Icon name="scan" size={40} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Scan a Document</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Take a photo with your camera or choose a document image from your gallery.
              </Text>

              <View style={styles.sourceBtnsRow}>
                <TouchableOpacity onPress={handleCapture} style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                  <Icon name="camera" size={16} color="#FFFFFF" />
                  <Text style={styles.selectBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handlePickImage}
                  style={[styles.selectBtnOutline, { borderColor: theme.accent }]}
                >
                  <Icon name="image" size={16} color={theme.accent} />
                  <Text style={[styles.selectBtnOutlineText, { color: theme.accent }]}>Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Document Filter Preset:</Text>
        <View style={styles.filterRow}>
          {[
            { key: 'bw', label: 'B&W Doc' },
            { key: 'grayscale', label: 'Grayscale' },
            { key: 'vibrant', label: 'Vibrant' },
            { key: 'none', label: 'Original' },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedFilter === filter.key
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setSelectedFilter(filter.key as any)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter.key ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[
            styles.scanBtn,
            selectedImage && !isScanning
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={applyScanFilter}
          disabled={!selectedImage || isScanning}
        >
          {isScanning ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.scanBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Processing Scan & PDF...
              </Text>
            </View>
          ) : (
            <Text style={[styles.scanBtnText, selectedImage ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
              {selectedImage ? 'Apply Filter & Build PDF' : 'Select or Capture Photo First'}
            </Text>
          )}
        </TouchableOpacity>

        {scannedResult && pdfResult && (
          <>
            <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
              <Text style={[styles.statusText, { color: theme.accent }]}>
                ✓ Scan ready — PDF ({formatBytes(pdfResult.size)}) · Image ({formatBytes(scannedResult.size)})
              </Text>
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownloadPdf}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Save PDF</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleSharePdf}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share PDF</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.secondaryBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={handleDownloadImage}
            >
              <Icon name="image" size={16} color={theme.accent} />
              <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
                Also Save Scanned Image (JPG)
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  uploadBox: { borderRadius: 16, borderWidth: 1, padding: 20, marginBottom: 16 },
  pickPlaceholder: { alignItems: 'center', paddingVertical: 10 },
  previewWrap: { alignItems: 'center' },
  imagePreview: { width: '100%', height: 220, borderRadius: 12 },
  fileName: { fontSize: 13, fontWeight: '700' },
  sourceBtnsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  changeBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  uploadTitle: { fontSize: 16, fontWeight: '700', marginTop: 10 },
  uploadSubtitle: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 6 },
  selectBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  selectBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  selectBtnOutline: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5 },
  selectBtnOutlineText: { fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, marginBottom: 8 },
  filterText: { fontSize: 12, fontWeight: '600' },
  scanBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  scanBtnText: { fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12, borderWidth: 1, marginTop: 10 },
  secondaryBtnText: { fontSize: 13, fontWeight: '600' },
  statusBox: { padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
