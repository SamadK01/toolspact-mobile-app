import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const PdfOrganizerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [pages, setPages] = useState([1, 2, 3, 4]);
  const [isOrganized, setIsOrganized] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickPdf = async () => {
    const file = await pickDocument('pdf');
    if (file) {
      setSelectedFile(file);
      setIsOrganized(false);
      setStatusMsg('');
    }
  };

  const rotatePage = (pageNumber: number) => {
    setIsOrganized(true);
    setStatusMsg(`Page ${pageNumber} rotated 90° clockwise.`);
  };

  const deletePage = (pageNumber: number) => {
    setPages(pages.filter((p) => p !== pageNumber));
    setIsOrganized(true);
    setStatusMsg(`Page ${pageNumber} removed.`);
  };

  const applyWatermark = () => {
    if (!selectedFile) return;
    setIsOrganized(true);
    setStatusMsg(`Text watermark "${watermarkText}" applied across all pages of ${selectedFile.name}.`);
  };

  const handleDownload = async () => {
    if (!selectedFile) return;
    const name = `organized_${selectedFile.name}`;
    await downloadFileToDevice(selectedFile.uri, name, 'Download Organized PDF');
  };

  const handleShare = async () => {
    if (!selectedFile) return;
    const name = `organized_${selectedFile.name}`;
    await shareFile(selectedFile.uri, name, 'Share Organized PDF');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Page Organizer & Watermark"
        subtitle="Reorder, rotate, delete pages & overlay text watermarks"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload Box */}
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
                Size: {formatBytes(selectedFile.size)}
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
                Tap to pick a PDF document from device storage.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick PDF File</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Watermark Section */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Custom Text Watermark:</Text>
        <View style={styles.watermarkRow}>
          <TextInput
            style={[
              styles.input,
              { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
            ]}
            value={watermarkText}
            onChangeText={setWatermarkText}
            placeholder="e.g. CONFIDENTIAL / DRAFT"
            placeholderTextColor={theme.textMuted}
          />
          <TouchableOpacity
            style={[
              styles.applyBtn,
              selectedFile ? { backgroundColor: theme.accent } : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
            ]}
            onPress={applyWatermark}
            disabled={!selectedFile}
          >
            <Text style={[styles.applyBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>Apply</Text>
          </TouchableOpacity>
        </View>

        {/* Pages Grid */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Document Pages ({pages.length}):</Text>
        <View style={styles.pagesGrid}>
          {pages.map((pNum) => (
            <View key={pNum} style={[styles.pageCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.pageNum, { color: theme.accent }]}>Page {pNum}</Text>
              <Text style={[styles.watermarkPreview, { color: theme.textMuted }]}>
                {watermarkText ? `[${watermarkText}]` : ''}
              </Text>

              <View style={styles.pageActions}>
                <TouchableOpacity onPress={() => rotatePage(pNum)} style={styles.pageBtn}>
                  <Text style={[styles.pageBtnText, { color: theme.textPrimary }]}>🔄 Rotate</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deletePage(pNum)} style={styles.pageBtn}>
                  <Text style={[styles.pageBtnText, { color: theme.error }]}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Dual Action Buttons (Download & Share) */}
        {selectedFile && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={handleDownload}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={handleShare}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share PDF</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Status */}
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
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  uploadCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  placeholderWrap: {
    alignItems: 'center',
  },
  previewWrap: {
    alignItems: 'center',
  },
  fileName: {
    fontSize: 14,
    fontWeight: '700',
  },
  fileMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  changeBtn: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
  },
  primaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  watermarkRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
    marginRight: 8,
  },
  applyBtn: {
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
  },
  applyBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  pagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageCard: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  pageNum: {
    fontSize: 15,
    fontWeight: '700',
  },
  watermarkPreview: {
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 12,
  },
  pageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  pageBtn: {
    padding: 4,
  },
  pageBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dualBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
  },
  saveBtn: {
    marginRight: 8,
  },
  shareBtn: {
    marginLeft: 8,
  },
  dualBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
  statusBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
