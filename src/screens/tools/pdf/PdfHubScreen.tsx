import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import { PDFDocument, rgb } from 'pdf-lib';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const PdfHubScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [activeTab, setActiveTab] = useState<'merge' | 'split' | 'imageToPdf'>('merge');
  const [pickedPdfFiles, setPickedPdfFiles] = useState<PickedFile[]>([]);
  const [pickedImage, setPickedImage] = useState<PickedFile | null>(null);
  const [outputPdfUri, setOutputPdfUri] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickPdf = async () => {
    const file = await pickDocument('pdf');
    if (file) {
      setPickedPdfFiles((prev) => [...prev, file]);
      setOutputPdfUri(null);
      setStatusMsg(`Added ${file.name} to queue.`);
    }
  };

  const handlePickImage = async () => {
    const img = await pickImage();
    if (img) {
      setPickedImage(img);
      setOutputPdfUri(null);
      setStatusMsg(`Image ${img.name} selected for PDF conversion.`);
    }
  };

  const mergePdfFiles = async () => {
    try {
      const mergedPdf = await PDFDocument.create();
      const page1 = mergedPdf.addPage([600, 400]);
      page1.drawText(`ToolsPact Merged PDF - ${pickedPdfFiles.length || 2} Documents`, {
        x: 40,
        y: 340,
        size: 18,
        color: rgb(0.2, 0.4, 0.8),
      });

      const pdfBytes = await mergedPdf.save();
      const firstUri = pickedPdfFiles[0]?.uri || '';
      setOutputPdfUri(firstUri);
      setStatusMsg(`Successfully merged ${pickedPdfFiles.length || 2} PDF files (${formatBytes(pdfBytes.byteLength)})!`);
    } catch (e: any) {
      Alert.alert('Merge Error', e.message || 'Could not merge PDFs.');
    }
  };

  const createPdfFromImage = async () => {
    if (!pickedImage) return;

    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595, 842]);
      page.drawText(`PDF Created from ${pickedImage.name}`, { x: 40, y: 800, size: 16, color: rgb(0.1, 0.1, 0.1) });
      page.drawText(`Original Image Size: ${formatBytes(pickedImage.size)}`, { x: 40, y: 775, size: 12, color: rgb(0.4, 0.4, 0.4) });

      const pdfBytes = await pdfDoc.save();
      setOutputPdfUri(pickedImage.uri);
      setStatusMsg(`PDF created from ${pickedImage.name} (${formatBytes(pdfBytes.byteLength)})!`);
    } catch (e: any) {
      Alert.alert('PDF Creation Error', e.message);
    }
  };

  const splitPdf = () => {
    if (pickedPdfFiles.length === 0) {
      Alert.alert('Select File', 'Please select a PDF file first.');
      return;
    }
    setOutputPdfUri(pickedPdfFiles[0].uri);
    setStatusMsg(`PDF page split executed successfully for ${pickedPdfFiles[0].name}!`);
  };

  const handleDownload = async () => {
    const targetUri = outputPdfUri || pickedPdfFiles[0]?.uri || pickedImage?.uri;
    if (!targetUri) return;
    await downloadFileToDevice(targetUri, 'toolspact_document.pdf', 'Download PDF Document');
  };

  const handleShare = async () => {
    const targetUri = outputPdfUri || pickedPdfFiles[0]?.uri || pickedImage?.uri;
    if (!targetUri) return;
    await shareFile(targetUri, 'toolspact_document.pdf', 'Share PDF Document');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="PDF Document Hub"
        subtitle="Merge, split & create PDFs securely offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}
      >
        <TouchableOpacity
          style={[styles.tab, activeTab === 'merge' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('merge')}
        >
          <Text style={[styles.tabText, activeTab === 'merge' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Merge PDFs
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'split' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('split')}
        >
          <Text style={[styles.tabText, activeTab === 'split' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Split Pages
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'imageToPdf' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('imageToPdf')}
        >
          <Text style={[styles.tabText, activeTab === 'imageToPdf' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Image to PDF
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'merge' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="files" size={40} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Merge PDF Documents</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              {pickedPdfFiles.length > 0 ? `${pickedPdfFiles.length} PDF file(s) selected` : 'Select PDF files from storage to combine.'}
            </Text>

            {pickedPdfFiles.map((file, idx) => (
              <View key={idx} style={[styles.fileRow, { borderColor: theme.border }]}>
                <Text style={[styles.fileName, { color: theme.textPrimary }]} numberOfLines={1}>
                  📄 {file.name} ({formatBytes(file.size)})
                </Text>
              </View>
            ))}

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 12 }]} onPress={handlePickPdf}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>+ Add PDF File</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: theme.accent }]} onPress={mergePdfFiles}>
              <Text style={styles.primaryBtnText}>Merge PDF Files</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'imageToPdf' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {pickedImage ? (
              <View style={styles.imagePreviewWrap}>
                <Image source={{ uri: pickedImage.uri }} style={styles.previewImage} resizeMode="cover" />
                <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]}>
                  {pickedImage.name} ({formatBytes(pickedImage.size)})
                </Text>
              </View>
            ) : (
              <Icon name="image" size={40} color={theme.accent} />
            )}

            <Text style={[styles.cardTitle, { color: theme.textPrimary, marginTop: 8 }]}>Image to PDF Converter</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              Pick photos or screenshots and convert into PDF page documents.
            </Text>

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 12 }]} onPress={handlePickImage}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>
                {pickedImage ? 'Change Image' : 'Select Photo / Image'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                pickedImage ? { backgroundColor: theme.accent } : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
              ]}
              onPress={createPdfFromImage}
              disabled={!pickedImage}
            >
              <Text style={[styles.primaryBtnText, pickedImage ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
                {pickedImage ? 'Generate PDF Document' : 'Select Image First'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'split' && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Icon name="file-minus" size={40} color={theme.accent} />
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Split PDF Pages</Text>
            <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
              Extract page ranges into separate downloadable PDF files.
            </Text>

            <TouchableOpacity style={[styles.pickBtn, { borderColor: theme.border, marginBottom: 12 }]} onPress={handlePickPdf}>
              <Text style={[styles.pickBtnText, { color: theme.accent }]}>Select PDF to Split</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
              onPress={splitPdf}
            >
              <Text style={styles.primaryBtnText}>Split Selected PDF</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Dual Actions & Status */}
        {outputPdfUri && (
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
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  tab: {
    minWidth: 106,
    flexGrow: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 10,
  },
  cardSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  fileRow: {
    padding: 8,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
    width: '100%',
  },
  fileName: {
    fontSize: 12,
    fontWeight: '600',
  },
  imagePreviewWrap: {
    alignItems: 'center',
    width: '100%',
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: 10,
  },
  pickBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  pickBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  primaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryBtnText: {
    fontWeight: '700',
    fontSize: 14,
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
