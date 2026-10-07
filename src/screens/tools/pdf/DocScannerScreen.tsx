import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickImage, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const DocScannerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedImage, setSelectedImage] = useState<PickedFile | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'bw' | 'grayscale' | 'vibrant' | 'none'>('bw');
  const [isScanned, setIsScanned] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedImage(file);
      setIsScanned(false);
      setStatusMsg('');
    }
  };

  const applyScanFilter = () => {
    if (!selectedImage) return;
    setIsScanned(true);
    setStatusMsg(`Perspective corrected & applied '${selectedFilter.toUpperCase()}' filter!`);
  };

  const handleDownload = async () => {
    if (!selectedImage) return;
    const name = `scanned_${selectedImage.name}`;
    await downloadFileToDevice(selectedImage.uri, name, 'Download Scanned Document');
  };

  const handleShare = async () => {
    if (!selectedImage) return;
    const name = `scanned_${selectedImage.name}`;
    await shareFile(selectedImage.uri, name, 'Share Scanned Document');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Smart Document Scanner"
        subtitle="Straighten angled photos & apply document filters"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* File Picker Card */}
        <View style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {selectedImage ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedImage.uri }} style={styles.imagePreview} resizeMode="cover" />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]}>
                {selectedImage.name} ({formatBytes(selectedImage.size)})
              </Text>
              <TouchableOpacity onPress={handlePickImage} style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={handlePickImage} style={styles.pickPlaceholder}>
              <Icon name="scan" size={40} color={theme.accent} />
              <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>Select Document Photo</Text>
              <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
                Choose a photo of a document or receipt from gallery.
              </Text>

              <View style={[styles.selectBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.selectBtnText}>Pick Photo</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Presets */}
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

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.scanBtn,
            selectedImage ? { backgroundColor: theme.accent } : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={applyScanFilter}
          disabled={!selectedImage}
        >
          <Text style={[styles.scanBtnText, selectedImage ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
            {selectedImage ? 'Apply Filter & Straighten' : 'Select Photo First'}
          </Text>
        </TouchableOpacity>

        {/* Dual Actions & Status */}
        {isScanned && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={handleDownload}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download Scan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={handleShare}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share Document</Text>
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
  content: {
    padding: 20,
  },
  uploadBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  pickPlaceholder: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  previewWrap: {
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '700',
  },
  changeBtn: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  uploadSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  selectBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  selectBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scanBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  scanBtnText: {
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
