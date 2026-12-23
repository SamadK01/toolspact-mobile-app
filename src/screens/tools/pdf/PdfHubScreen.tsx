import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PDFDocument } from 'pdf-lib';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import {
  pickDocument,
  pickMultipleDocuments,
  pickMultipleImages,
  PickedFile,
  formatBytes,
  readFileAsBase64,
  writeBase64ToCache,
} from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';
import { compressImageNative } from '../../../utils/imageProcessor';

function parsePageRanges(rangeText: string, maxPages: number): number[] {
  const result: number[] = [];
  const parts = rangeText.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const a = Math.min(maxPages, Math.max(1, parseInt(startStr, 10) || 1));
      const b = Math.min(maxPages, Math.max(1, parseInt(endStr, 10) || maxPages));
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let p = start; p <= end; p++) {
        if (!result.includes(p - 1)) result.push(p - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= maxPages && !result.includes(p - 1)) {
        result.push(p - 1);
      }
    }
  }
  return result;
}

export const PdfHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [activeTab, setActiveTab] = useState<'merge' | 'split' | 'imageToPdf'>('merge');
  const [mergeFiles, setMergeFiles] = useState<PickedFile[]>([]);
  const [splitFile, setSplitFile] = useState<PickedFile | null>(null);
  const [splitTotalPages, setSplitTotalPages] = useState<number>(0);
  const [pageRangeInput, setPageRangeInput] = useState('1-1');
  const [pickedImages, setPickedImages] = useState<PickedFile[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [outputPdf, setOutputPdf] = useState<{ uri: string; size: number; fileName: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handleAddMergePdfs = async () => {
    const files = await pickMultipleDocuments('pdf');
    if (files.length > 0) {
      setMergeFiles((prev) => [...prev, ...files]);
      setOutputPdf(null);
      setStatusMsg('');
    }
  };

  const removeMergeFile = (idx: number) => {
    setMergeFiles((prev) => prev.filter((_, i) => i !== idx));
    setOutputPdf(null);
  };

  const handlePickSplitPdf = async () => {
    const file = await pickDocument('pdf');
    if (!file) return;
    setIsBusy(true);
    try {
      const b64 = await readFileAsBase64(file.uri);
      const doc = await PDFDocument.load(b64, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setSplitFile(file);
      setSplitTotalPages(count);
      setPageRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
      setOutputPdf(null);
      setStatusMsg(`Loaded ${file.name} (${count} page${count === 1 ? '' : 's'})`);
    } catch (e: any) {
      Alert.alert('PDF Load Error', e?.message || 'Could not read PDF file.');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePickImages = async () => {
    const imgs = await pickMultipleImages(15);
    if (imgs.length > 0) {
      setPickedImages((prev) => [...prev, ...imgs]);
      setOutputPdf(null);
      setStatusMsg('');
    }
  };

  const mergePdfFiles = async () => {
    if (mergeFiles.length < 2) {
      Alert.alert('Add More PDFs', 'Select at least 2 PDF files to merge.');
      return;
    }
    setIsBusy(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const file of mergeFiles) {
        const b64 = await readFileAsBase64(file.uri);
        const srcDoc = await PDFDocument.load(b64, { ignoreEncryption: true });
        const copied = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        copied.forEach((p) => mergedPdf.addPage(p));
      }

      const outBase64 = await mergedPdf.saveAsBase64();
      const saved = await writeBase64ToCache(outBase64, 'merged_document.pdf');
      setOutputPdf({ ...saved, fileName: 'merged_document.pdf' });
      setStatusMsg(
        `Merged ${mergeFiles.length} PDFs (${mergedPdf.getPageCount()} total pages · ${formatBytes(saved.size)})`
      );
    } catch (e: any) {
      Alert.alert('Merge Error', e?.message || 'Could not merge selected PDFs.');
    } finally {
      setIsBusy(false);
    }
  };

  const splitPdf = async () => {
    if (!splitFile) {
      Alert.alert('Select File', 'Please select a PDF file first.');
      return;
    }
    const indices = parsePageRanges(pageRangeInput, splitTotalPages);
    if (indices.length === 0) {
      Alert.alert('Invalid Range', `Enter page numbers between 1 and ${splitTotalPages} (e.g. 1-2, 4).`);
      return;
    }
    setIsBusy(true);
    try {
      const b64 = await readFileAsBase64(splitFile.uri);
      const srcDoc = await PDFDocument.load(b64, { ignoreEncryption: true });
      const newDoc = await PDFDocument.create();
      const copied = await newDoc.copyPages(srcDoc, indices);
      copied.forEach((p) => newDoc.addPage(p));

      const outBase64 = await newDoc.saveAsBase64();
      const base = splitFile.name.replace(/\.[^/.]+$/, '');
      const fileName = `${base}_pages.pdf`;
      const saved = await writeBase64ToCache(outBase64, fileName);
      setOutputPdf({ ...saved, fileName });
      setStatusMsg(`Extracted ${indices.length} page(s) into ${fileName} (${formatBytes(saved.size)})`);
    } catch (e: any) {
      Alert.alert('Split Error', e?.message || 'Could not split PDF.');
    } finally {
      setIsBusy(false);
    }
  };

  const createPdfFromImages = async () => {
    if (pickedImages.length === 0) return;
    setIsBusy(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const pageW = 595;
      const pageH = 842;
      const margin = 24;

      for (let i = 0; i < pickedImages.length; i++) {
        const img = pickedImages[i];
        setStatusMsg(`Adding image ${i + 1} of ${pickedImages.length}...`);
        // Normalize via native EXIF-aware processor so portrait camera photos stay upright and fast
        const normalized = await compressImageNative(img.uri, 90, 'JPEG', 2400);
        const b64 = await readFileAsBase64(normalized.uri);
        const embeddedImg = await pdfDoc.embedJpg(b64);

        const scale = Math.min(
          (pageW - margin * 2) / embeddedImg.width,
          (pageH - margin * 2) / embeddedImg.height
        );
        const drawW = embeddedImg.width * scale;
        const drawH = embeddedImg.height * scale;

        const page = pdfDoc.addPage([pageW, pageH]);
        page.drawImage(embeddedImg, {
          x: (pageW - drawW) / 2,
          y: (pageH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }

      const outBase64 = await pdfDoc.saveAsBase64();
      const saved = await writeBase64ToCache(outBase64, 'images_to_pdf.pdf');
      setOutputPdf({ ...saved, fileName: 'images_to_pdf.pdf' });
      setStatusMsg(
        `Created ${pickedImages.length}-page PDF (${formatBytes(saved.size)})`
      );
    } catch (e: any) {
      Alert.alert('PDF Creation Error', e?.message || 'Could not create PDF from images.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Document Hub"
        subtitle="Merge, split & convert images to PDF offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {([
          { id: 'merge', label: 'Merge PDFs' },
          { id: 'split', label: 'Split Pages' },
          { id: 'imageToPdf', label: 'Image to PDF' },
        ] as const).map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, activeTab === t.id && { backgroundColor: theme.accent }]}
            onPress={() => {
              setActiveTab(t.id);
              setOutputPdf(null);
              setStatusMsg('');
            }}
          >
            <Text style={[styles.tabText, activeTab === t.id ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <StepIndicator
          steps={['Pick Files', 'Build PDF', 'Save']}
          currentStep={
            outputPdf
              ? 3
              : (activeTab === 'merge' && mergeFiles.length > 0) ||
                (activeTab === 'split' && Boolean(splitFile)) ||
                (activeTab === 'imageToPdf' && pickedImages.length > 0)
              ? 2
              : 1
          }
        />
        {activeTab === 'merge' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="files" size={38} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Merge PDF Documents</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              {mergeFiles.length > 0
                ? `${mergeFiles.length} PDF file(s) queued in order`
                : 'Select 2 or more PDF files to combine into one real PDF.'}
            </Text>

            {mergeFiles.map((file, idx) => (
              <View key={`${file.name}-${idx}`} style={[styles.fileRow, { borderColor: theme.border }]}>
                <Text style={[styles.fileName, { color: theme.textPrimary }]} numberOfLines={1}>
                  {idx + 1}. {file.name} ({formatBytes(file.size)})
                </Text>
                <TouchableOpacity onPress={() => removeMergeFile(idx)} hitSlop={8}>
                  <Icon name="trash" size={16} color={theme.error} />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 12 }]} onPress={handleAddMergePdfs}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>+ Add PDF File(s)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                mergeFiles.length >= 2 && !isBusy
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.inputBg, opacity: 0.6 },
              ]}
              onPress={mergePdfFiles}
              disabled={mergeFiles.length < 2 || isBusy}
            >
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={[styles.primaryBtnText, { color: mergeFiles.length >= 2 ? '#FFFFFF' : theme.textMuted }]}>
                  Merge {mergeFiles.length} PDF Files
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'split' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="file-minus" size={38} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Split / Extract PDF Pages</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              {splitFile
                ? `${splitFile.name} · ${splitTotalPages} page(s)`
                : 'Pick a PDF and specify which pages to extract into a new PDF.'}
            </Text>

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 14 }]} onPress={handlePickSplitPdf}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>
                {splitFile ? 'Change PDF File' : 'Select PDF to Split'}
              </Text>
            </TouchableOpacity>

            {splitFile && (
              <View style={styles.rangeWrap}>
                <Text style={[styles.rangeLabel, { color: theme.textSecondary }]}>
                  Pages to extract (1 to {splitTotalPages}, e.g. 1-2, 4):
                </Text>
                <TextInput
                  style={[styles.rangeInput, { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border }]}
                  value={pageRangeInput}
                  onChangeText={setPageRangeInput}
                  placeholder="1-2, 4"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                splitFile && !isBusy ? { backgroundColor: theme.accent } : { backgroundColor: theme.inputBg, opacity: 0.6 },
              ]}
              onPress={splitPdf}
              disabled={!splitFile || isBusy}
            >
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={[styles.primaryBtnText, { color: splitFile ? '#FFFFFF' : theme.textMuted }]}>
                  Extract Selected Pages
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'imageToPdf' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {pickedImages.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {pickedImages.map((img, i) => (
                  <View key={`${img.uri}-${i}`} style={styles.thumbWrap}>
                    <Image source={{ uri: img.uri }} style={styles.thumbImg} resizeMode="cover" />
                    <TouchableOpacity
                      onPress={() => setPickedImages((prev) => prev.filter((_, idx) => idx !== i))}
                      style={[styles.thumbRemove, { backgroundColor: theme.error }]}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Icon name="image" size={38} color={theme.accent} />
            )}

            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Image to PDF Converter</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              {pickedImages.length > 0
                ? `${pickedImages.length} image(s) ready to pack into A4 PDF pages`
                : 'Pick one or multiple photos to embed into a real PDF document.'}
            </Text>

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 12 }]} onPress={handlePickImages}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>
                {pickedImages.length > 0 ? '+ Add More Images' : 'Select Photo(s)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                pickedImages.length > 0 && !isBusy
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.inputBg, opacity: 0.6 },
              ]}
              onPress={createPdfFromImages}
              disabled={pickedImages.length === 0 || isBusy}
            >
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={[styles.primaryBtnText, { color: pickedImages.length > 0 ? '#FFFFFF' : theme.textMuted }]}>
                  Generate PDF Document
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {outputPdf && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={() => downloadFileToDevice(outputPdf.uri, outputPdf.fileName, 'document')}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={() => shareFile(outputPdf.uri, outputPdf.fileName, 'Share PDF Document')}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share PDF</Text>
            </TouchableOpacity>
          </View>
        )}

        {statusMsg !== '' && (
          <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
            <Text style={[styles.statusText, { color: theme.accent }]}>✓ {statusMsg}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: { flexDirection: 'row', marginHorizontal: 20, marginTop: 12, borderRadius: 12, borderWidth: 1, padding: 3 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabText: { fontSize: 12, fontWeight: '700' },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  card: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 18, fontWeight: '700', marginTop: 10 },
  cardSub: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16, lineHeight: 18 },
  fileRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderWidth: 1, borderRadius: 8, marginBottom: 8, width: '100%' },
  fileName: { fontSize: 12, fontWeight: '600', flex: 1, marginRight: 8 },
  rangeWrap: { width: '100%', marginBottom: 14 },
  rangeLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  rangeInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 42, fontSize: 14 },
  thumbWrap: { marginRight: 10, position: 'relative' },
  thumbImg: { width: 84, height: 104, borderRadius: 10 },
  thumbRemove: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  pickBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8, borderWidth: 1 },
  pickBtnText: { fontSize: 13, fontWeight: '600' },
  primaryBtn: { width: '100%', paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  primaryBtnText: { fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  statusBox: { padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
