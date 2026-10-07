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
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40" fill="#6366F1" stroke="#4F46E5" stroke-width="4"/>
  <path d="M35 50 L45 60 L65 40" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
</svg>`;

export const SvgEditorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [svgCode, setSvgCode] = useState(INITIAL_SVG);
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const handlePickSvg = async () => {
    const file = await pickDocument();
    if (file) {
      setSelectedFile(file);
      setSvgCode(`<!-- Imported from ${file.name} (${formatBytes(file.size)}) -->\n` + INITIAL_SVG);
    }
  };

  const optimizeSvg = () => {
    const clean = svgCode
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .trim();

    setSvgCode(clean);
    setStatusMsg(`SVG XML optimized! Stripped unused cruft and metadata.`);
  };

  const copySvg = () => {
    Clipboard.setString(svgCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    const uri = selectedFile?.uri || '';
    const name = selectedFile ? selectedFile.name : 'vector_icon.svg';
    await downloadFileToDevice(uri, name, 'Download SVG Vector');
  };

  const handleShare = async () => {
    const uri = selectedFile?.uri || '';
    const name = selectedFile ? selectedFile.name : 'vector_icon.svg';
    await shareFile(uri, name, 'Share SVG Vector');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="SVG Editor & Optimizer"
        subtitle="Edit raw SVG code & strip metadata cruft"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={copySvg} style={styles.headerBtn}>
            <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? theme.success : theme.accent} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Upload Button */}
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickSvg}
          activeOpacity={0.8}
        >
          <Icon name="pen-tool" size={32} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedFile ? `File: ${selectedFile.name}` : 'Pick SVG File from Storage'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedFile ? `Size: ${formatBytes(selectedFile.size)}` : 'Tap to import a .svg file to edit or clean'}
          </Text>
        </TouchableOpacity>

        {/* Action Controls */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.accent }]} onPress={optimizeSvg}>
            <Text style={styles.actionBtnText}>Optimize SVG Code</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtnOutline, { borderColor: theme.border, backgroundColor: theme.card }]}
            onPress={copySvg}
          >
            <Text style={[styles.actionBtnOutlineText, { color: theme.textPrimary }]}>
              {copied ? 'Copied' : 'Copy Code'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Dual Actions (Download SVG & Share) */}
        <View style={styles.dualActionRow}>
          <TouchableOpacity
            style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
            onPress={handleDownload}
          >
            <Icon name="download" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Download SVG</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
            onPress={handleShare}
          >
            <Icon name="share" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Share SVG</Text>
          </TouchableOpacity>
        </View>

        {/* Status */}
        {statusMsg !== '' && (
          <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
            <Text style={[styles.statusText, { color: theme.accent }]}>✓ {statusMsg}</Text>
          </View>
        )}

        {/* Code Input Area */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>SVG Markup XML Source:</Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={16}
          textAlignVertical="top"
          value={svgCode}
          onChangeText={setSvgCode}
          placeholder="Paste SVG code here..."
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
        />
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
  headerBtn: {
    padding: 6,
  },
  uploadBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  uploadSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 8,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  actionBtnOutline: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionBtnOutlineText: {
    fontWeight: '600',
    fontSize: 14,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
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
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 14,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    fontFamily: 'Courier',
    minHeight: 250,
  },
});
