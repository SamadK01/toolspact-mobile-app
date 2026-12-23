import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { StepIndicator } from '../../../components/common/StepIndicator';
import {
  pickDocument,
  PickedFile,
  formatBytes,
  readFileAsBase64,
  writeBase64ToCache,
} from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

interface PageConfig {
  originalIndex: number;
  pageNumber: number;
  rotation: number;
}

const PAGE_BATCH = 12;

export const PdfOrganizerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [watermarkText, setWatermarkText] = useState('');
  const [pages, setPages] = useState<PageConfig[]>([]);
  const [visiblePages, setVisiblePages] = useState<number>(PAGE_BATCH);
  const [loadingMorePages, setLoadingMorePages] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [outputPdf, setOutputPdf] = useState<{ uri: string; size: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickPdf = async () => {
    const file = await pickDocument('pdf');
    if (!file) return;
    setIsBusy(true);
    try {
      const b64 = await readFileAsBase64(file.uri);
      const doc = await PDFDocument.load(b64, { ignoreEncryption: true });
      const count = doc.getPageCount();
      const initialPages: PageConfig[] = Array.from({ length: count }, (_, i) => ({
        originalIndex: i,
        pageNumber: i + 1,
        rotation: 0,
      }));
      setSelectedFile(file);
      setPages(initialPages);
      setVisiblePages(PAGE_BATCH);
      setOutputPdf(null);
      setStatusMsg(`Loaded ${count} page(s) from ${file.name}`);
    } catch (e: any) {
      Alert.alert('PDF Error', e?.message || 'Could not open PDF document.');
    } finally {
      setIsBusy(false);
    }
  };

  const rotatePage = (idx: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
    setOutputPdf(null);
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[target];
      copy[target] = temp;
      return copy;
    });
    setOutputPdf(null);
  };

  const deletePage = (idx: number) => {
    if (pages.length <= 1) {
      Alert.alert('Minimum 1 Page', 'A PDF must keep at least one page.');
      return;
    }
    setPages((prev) => prev.filter((_, i) => i !== idx));
    setOutputPdf(null);
  };

  const buildOrganizedPdf = async () => {
    if (!selectedFile || pages.length === 0) return;
    setIsBusy(true);
    try {
      const b64 = await readFileAsBase64(selectedFile.uri);
      const srcDoc = await PDFDocument.load(b64, { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();
      const font = watermarkText.trim()
        ? await outDoc.embedFont(StandardFonts.HelveticaBold)
        : null;

      const indices = pages.map((p) => p.originalIndex);
      const copiedPages = await outDoc.copyPages(srcDoc, indices);

      copiedPages.forEach((page, i) => {
        const cfg = pages[i];
        if (cfg.rotation !== 0) {
          const existingAngle = page.getRotation().angle || 0;
          page.setRotation(degrees((existingAngle + cfg.rotation) % 360));
        }

        if (font && watermarkText.trim()) {
          const { width, height } = page.getSize();
          const wm = watermarkText.trim();
          const angleDeg = 38;
          const rad = (angleDeg * Math.PI) / 180;
          const fontSize = Math.min(46, Math.max(18, Math.floor((Math.min(width, height) * 0.72) / Math.max(wm.length * 0.62, 4))));
          const textWidth = font.widthOfTextAtSize(wm, fontSize);
          const x = width / 2 - (textWidth / 2) * Math.cos(rad);
          const y = height / 2 - (textWidth / 2) * Math.sin(rad);
          page.drawText(wm, {
            x,
            y,
            size: fontSize,
            font,
            color: rgb(0.5, 0.5, 0.5),
            opacity: 0.25,
            rotate: degrees(angleDeg),
          });
        }

        outDoc.addPage(page);
      });

      const outBase64 = await outDoc.saveAsBase64();
      const saved = await writeBase64ToCache(outBase64, `organized_${selectedFile.name}`);
      setOutputPdf(saved);
      setStatusMsg(
        `Built organized PDF (${pages.length} page${pages.length === 1 ? '' : 's'} · ${formatBytes(saved.size)})`
      );
    } catch (e: any) {
      Alert.alert('Build Error', e?.message || 'Could not build organized PDF.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Organizer & Watermark"
        subtitle="Reorder, rotate, delete pages & stamp watermarks"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <StepIndicator
          steps={['Pick PDF', 'Organize', 'Save']}
          currentStep={outputPdf ? 3 : selectedFile ? 2 : 1}
        />
        <TouchableOpacity
          style={[styles.uploadCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickPdf}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="layers" size={32} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 6 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                {formatBytes(selectedFile.size)} · {pages.length} active page(s)
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change PDF</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="layers" size={36} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select PDF File</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to pick a PDF document to reorder, rotate, delete pages or add a watermark.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick PDF File</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>
          Optional Diagonal Watermark Text:
        </Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          value={watermarkText}
          onChangeText={(t) => {
            setWatermarkText(t);
            setOutputPdf(null);
          }}
          placeholder="Leave empty for none, or e.g. CONFIDENTIAL"
          placeholderTextColor={theme.textMuted}
        />

        {pages.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Document Pages (showing {Math.min(visiblePages, pages.length)} of {pages.length}):
            </Text>
            <View style={styles.pagesGrid}>
              {pages.slice(0, visiblePages).map((p, idx) => (
                <View
                  key={`${p.originalIndex}-${idx}`}
                  style={[styles.pageCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <Text style={[styles.pageNum, { color: theme.accent }]}>
                    #{idx + 1} (Orig p.{p.pageNumber})
                  </Text>
                  <Text style={[styles.rotInfo, { color: theme.textSecondary }]}>
                    Rotation: {p.rotation}°
                  </Text>

                  <View style={styles.pageActions}>
                    <TouchableOpacity onPress={() => movePage(idx, -1)} disabled={idx === 0} style={styles.pageBtn}>
                      <Text style={[styles.pageBtnText, { color: idx === 0 ? theme.textMuted : theme.textPrimary }]}>
                        ◀
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => rotatePage(idx)} style={styles.pageBtn}>
                      <Text style={[styles.pageBtnText, { color: theme.accent }]}>↻ 90°</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => movePage(idx, 1)} disabled={idx === pages.length - 1} style={styles.pageBtn}>
                      <Text style={[styles.pageBtnText, { color: idx === pages.length - 1 ? theme.textMuted : theme.textPrimary }]}>
                        ▶
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deletePage(idx)} style={styles.pageBtn}>
                      <Icon name="trash" size={14} color={theme.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>

            {visiblePages < pages.length && (
              <TouchableOpacity
                style={[styles.loadMoreBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => {
                  setLoadingMorePages(true);
                  setTimeout(() => {
                    setVisiblePages((prev) => Math.min(prev + PAGE_BATCH, pages.length));
                    setLoadingMorePages(false);
                  }, 120);
                }}
                disabled={loadingMorePages}
              >
                {loadingMorePages ? (
                  <ActivityIndicator size="small" color={theme.accent} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: theme.accent }]}>
                    Load More Pages ({pages.length - visiblePages} remaining)
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.buildBtn, { backgroundColor: theme.accent }]}
              onPress={buildOrganizedPdf}
              disabled={isBusy}
            >
              {isBusy ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.buildBtnText}>Apply Changes & Build PDF</Text>
              )}
            </TouchableOpacity>
          </>
        )}

        {outputPdf && selectedFile && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={() => downloadFileToDevice(outputPdf.uri, `organized_${selectedFile.name}`, 'document')}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={() => shareFile(outputPdf.uri, `organized_${selectedFile.name}`, 'Share Organized PDF')}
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
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  uploadCard: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center', marginBottom: 16 },
  placeholderWrap: { alignItems: 'center' },
  previewWrap: { alignItems: 'center' },
  fileName: { fontSize: 14, fontWeight: '700' },
  fileMeta: { fontSize: 12, marginTop: 2 },
  changeBtn: { marginTop: 8, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  changeBtnText: { fontSize: 12, fontWeight: '600' },
  cardTitle: { fontSize: 15, fontWeight: '700', marginTop: 6 },
  cardSub: { fontSize: 12, marginTop: 2, marginBottom: 12, textAlign: 'center' },
  primaryBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { height: 44, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, fontSize: 14, marginBottom: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  pagesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 12 },
  pageCard: { width: '48%', borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 12, alignItems: 'center' },
  pageNum: { fontSize: 13, fontWeight: '700' },
  rotInfo: { fontSize: 11, marginTop: 4, marginBottom: 10 },
  pageActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  pageBtn: { padding: 5 },
  pageBtnText: { fontSize: 12, fontWeight: '700' },
  buildBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  loadMoreBtn: { paddingVertical: 12, borderRadius: 10, borderWidth: 1, alignItems: 'center', marginBottom: 14 },
  loadMoreText: { fontSize: 13, fontWeight: '700' },
  buildBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  statusBox: { padding: 14, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  statusText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});
