import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { md5, sha1, sha256, sha512 } from '../../../utils/cryptoUtils';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const HashGeneratorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [inputText, setInputText] = useState('ToolsPact Security Suite');
  const [uppercase, setUppercase] = useState(false);
  const [compareHash, setCompareHash] = useState('');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!inputText) {
      setHashes({});
      return;
    }
    const fmt = (val: string) => (uppercase ? val.toUpperCase() : val);
    setHashes({
      'MD5 (128-bit)': fmt(md5(inputText)),
      'SHA-1 (160-bit)': fmt(sha1(inputText)),
      'SHA-256 (256-bit)': fmt(sha256(inputText)),
      'SHA-512 (512-bit)': fmt(sha512(inputText)),
    });
  }, [inputText, uppercase]);

  const matchedAlgo = compareHash.trim()
    ? Object.entries(hashes).find(
        ([, val]) => val.toLowerCase() === compareHash.trim().toLowerCase()
      )?.[0]
    : null;

  const copyHash = (key: string, val: string) => {
    Clipboard.setString(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatHashReport = () =>
    `ToolsPact Hash Checksum Report\nInput: ${inputText}\n\n${Object.entries(hashes)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n')}`;

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Hash & Checksum Generator"
        subtitle="MD5, SHA-1, SHA-256 & SHA-512 offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Text Input to Hash:</Text>
          <View style={styles.caseToggle}>
            <Text style={[styles.caseLabel, { color: theme.textSecondary }]}>UPPERCASE</Text>
            <Switch
              value={uppercase}
              onValueChange={setUppercase}
              trackColor={{ false: '#767577', true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={inputText}
          onChangeText={setInputText}
          placeholder="Enter text to generate cryptographic hashes..."
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
        />

        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Calculated Checksums:</Text>

        {Object.entries(hashes).map(([algo, hashVal]) => {
          const isMatch = matchedAlgo === algo;
          return (
            <View
              key={algo}
              style={[
                styles.hashCard,
                {
                  backgroundColor: theme.card,
                  borderColor: isMatch ? theme.success : theme.border,
                },
              ]}
            >
              <View style={styles.hashCardHeader}>
                <Text style={[styles.algoTitle, { color: isMatch ? theme.success : theme.accent }]}>
                  {algo} {isMatch ? '✓ MATCH' : ''}
                </Text>
                <TouchableOpacity onPress={() => copyHash(algo, hashVal)} style={styles.copyBtn}>
                  <Icon
                    name={copiedKey === algo ? 'check' : 'copy'}
                    size={16}
                    color={copiedKey === algo ? theme.success : theme.accent}
                  />
                  <Text
                    style={[
                      styles.copyText,
                      { color: copiedKey === algo ? theme.success : theme.accent },
                    ]}
                  >
                    {copiedKey === algo ? 'Copied' : 'Copy'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.hashValue, { color: theme.textPrimary }]} selectable>
                {hashVal}
              </Text>
            </View>
          );
        })}

        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 8 }]}>
          Verify / Compare Expected Hash (Optional):
        </Text>
        <TextInput
          style={[
            styles.compareInput,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          value={compareHash}
          onChangeText={setCompareHash}
          placeholder="Paste a hash to verify against results above..."
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {compareHash.trim() !== '' && (
          <Text
            style={[
              styles.verifyText,
              { color: matchedAlgo ? theme.success : theme.error },
            ]}
          >
            {matchedAlgo ? `✓ Matches ${matchedAlgo}` : '✗ Does not match any generated hash'}
          </Text>
        )}

        {Object.keys(hashes).length > 0 && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
              onPress={() => downloadFileToDevice(formatHashReport(), 'checksums.txt', 'document')}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download (.txt)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, { backgroundColor: theme.accent }]}
              onPress={() => shareFile(formatHashReport(), 'checksums.txt', 'Share Checksums')}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share Hashes</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 32 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  caseToggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caseLabel: { fontSize: 11, fontWeight: '700' },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14, minHeight: 88 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginTop: 18, marginBottom: 12 },
  hashCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 12 },
  hashCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  algoTitle: { fontSize: 13, fontWeight: '700' },
  copyBtn: { flexDirection: 'row', alignItems: 'center' },
  copyText: { fontSize: 12, fontWeight: '600', marginLeft: 4 },
  hashValue: { fontSize: 12, fontFamily: 'Courier', lineHeight: 18 },
  compareInput: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, fontFamily: 'Courier' },
  verifyText: { fontSize: 12, fontWeight: '700', marginTop: 6 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, gap: 10 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
