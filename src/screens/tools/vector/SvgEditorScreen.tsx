import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes, readFileAsText } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const INITIAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="42" fill="#6366F1" stroke="#4F46E5" stroke-width="4"/>
  <path d="M32 50 L45 63 L70 38" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const SvgEditorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [svgCode, setSvgCode] = useState(INITIAL_SVG);
  const [statusMsg, setStatusMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const handlePickSvg = async () => {
    const file = await pickDocument('svg');
    if (!file) return;
    try {
      const content = await readFileAsText(file.uri);
      if (!content.includes('<svg')) {
        Alert.alert('Invalid SVG', 'The selected file does not appear to contain valid SVG markup.');
        return;
      }
      setSelectedFile(file);
      setSvgCode(content);
      setStatusMsg(`Loaded ${file.name} (${formatBytes(content.length)})`);
    } catch (e: any) {
      Alert.alert('Read Error', e?.message || 'Could not read SVG file.');
    }
  };

  const optimizeSvg = () => {
    const before = svgCode.length;
    const clean = svgCode
      .replace(/<\?xml[\s\S]*?\?>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();

    const after = clean.length;
    const savedPct = before > 0 ? Math.max(0, Math.round(((before - after) / before) * 100)) : 0;
    setSvgCode(clean);
    setStatusMsg(`Optimized SVG: ${formatBytes(before)} → ${formatBytes(after)} (${savedPct}% smaller)`);
  };

  const copySvg = () => {
    Clipboard.setString(svgCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!svgCode.trim()) return;
    const name = selectedFile?.name?.endsWith('.svg') ? selectedFile.name : 'vector_icon.svg';
    await downloadFileToDevice(svgCode, name, 'document');
  };

  const handleShare = async () => {
    if (!svgCode.trim()) return;
    const name = selectedFile?.name?.endsWith('.svg') ? selectedFile.name : 'vector_icon.svg';
    await shareFile(svgCode, name, 'Share SVG Vector');
  };

  const canPreview = svgCode.includes('<svg') && svgCode.includes('</svg>');

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="SVG Editor & Optimizer"
        subtitle="Preview, edit raw SVG & strip metadata"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={copySvg} style={styles.headerBtn}>
            <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? theme.success : theme.accent} />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Live SVG Visual Preview */}
        <View style={[styles.previewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.previewLabel, { color: theme.textSecondary }]}>Live Vector Preview</Text>
          <View style={[styles.canvasBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            {canPreview ? (
              <SvgXml xml={svgCode} width={130} height={130} />
            ) : (
              <Text style={[styles.invalidText, { color: theme.textMuted }]}>
                Enter valid &lt;svg&gt;...&lt;/svg&gt; markup to preview
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickSvg}
          activeOpacity={0.8}
        >
          <Icon name="pen-tool" size={28} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedFile ? `Loaded: ${selectedFile.name}` : 'Import .SVG File from Storage'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {formatBytes(svgCode.length)} current markup size
          </Text>
        </TouchableOpacity>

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

        {statusMsg !== '' && (
          <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
            <Text style={[styles.statusText, { color: theme.accent }]}>✓ {statusMsg}</Text>
          </View>
        )}

        <Text style={[styles.label, { color: theme.textSecondary }]}>SVG Markup XML Source:</Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={14}
          textAlignVertical="top"
          value={svgCode}
          onChangeText={setSvgCode}
          placeholder="Paste SVG code here..."
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  headerBtn: { padding: 6 },
  previewCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 14, alignItems: 'center' },
  previewLabel: { fontSize: 12, fontWeight: '700', marginBottom: 10 },
  canvasBox: { width: '100%', minHeight: 150, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  invalidText: { fontSize: 12 },
  uploadBox: { borderRadius: 14, borderWidth: 1, padding: 14, alignItems: 'center', marginBottom: 14 },
  uploadTitle: { fontSize: 14, fontWeight: '700', marginTop: 6 },
  uploadSubtitle: { fontSize: 12, marginTop: 2 },
  actionRow: { flexDirection: 'row', marginBottom: 12 },
  actionBtn: { flex: 1, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10, marginRight: 8, alignItems: 'center' },
  actionBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  actionBtnOutline: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  actionBtnOutlineText: { fontWeight: '600', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  statusBox: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 14 },
  statusText: { fontSize: 13, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 13, fontFamily: 'Courier', minHeight: 220 },
});
