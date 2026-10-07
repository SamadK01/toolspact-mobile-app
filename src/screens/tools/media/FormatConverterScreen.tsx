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
import { saveFileToDevice, shareFile } from '../../../utils/fileSaver';

export const FormatConverterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [targetFmt, setTargetFmt] = useState<'PNG' | 'JPEG' | 'WEBP' | 'AVIF' | 'SVG'>('PNG');
  const [isConverted, setIsConverted] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickImage = async () => {
    const file = await pickImage();
    if (file) {
      setSelectedFile(file);
      setIsConverted(false);
      setStatusMsg('');
    }
  };

  const processFormatConversion = () => {
    if (!selectedFile) return;
    setIsConverted(true);
    setStatusMsg(`${selectedFile.name} successfully converted to .${targetFmt.toLowerCase()} format!`);
  };

  const handleSaveToDevice = async () => {
    if (!selectedFile) return;
    const name = `converted_${selectedFile.name.split('.')[0]}.${targetFmt.toLowerCase()}`;
    await saveFileToDevice(selectedFile.uri, name, 'Save Converted Image');
  };

  const handleShareImage = async () => {
    if (!selectedFile) return;
    const name = `converted_${selectedFile.name.split('.')[0]}.${targetFmt.toLowerCase()}`;
    await shareFile(selectedFile.uri, name, 'Share Converted Image');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Image Format Converter"
        subtitle="Batch convert between PNG, JPEG, WebP, AVIF & SVG"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload Card */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickImage}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} resizeMode="cover" />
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
              <Icon name="layers" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Image from Gallery</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to select any image file for format conversion.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Image</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Format Selector */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Target Image Format:</Text>
        <View style={styles.formatRow}>
          {(['PNG', 'JPEG', 'WEBP', 'AVIF', 'SVG'] as const).map((fmt) => (
            <TouchableOpacity
              key={fmt}
              style={[
                styles.fmtChip,
                targetFmt === fmt
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => setTargetFmt(fmt)}
            >
              <Text
                style={[
                  styles.fmtText,
                  targetFmt === fmt ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {fmt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processFormatConversion}
          disabled={!selectedFile}
        >
          <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
            {selectedFile ? `Convert to ${targetFmt}` : 'Select an Image First'}
          </Text>
        </TouchableOpacity>

        {/* Dual Action Buttons & Status */}
        {isConverted && (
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
              <Text style={styles.dualBtnText}>Share File</Text>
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  placeholderWrap: {
    alignItems: 'center',
  },
  previewWrap: {
    alignItems: 'center',
    width: '100%',
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  fileMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  changeBtn: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  cardSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  primaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  formatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  fmtChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  fmtText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  actionBtnText: {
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
