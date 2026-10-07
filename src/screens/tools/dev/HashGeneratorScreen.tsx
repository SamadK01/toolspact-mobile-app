import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { md5, sha256 } from '../../../utils/cryptoUtils';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const HashGeneratorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [inputText, setInputText] = useState('ToolsPact Security Suite');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    generateHashes(inputText);
  }, [inputText]);

  const generateHashes = (text: string) => {
    if (!text) {
      setHashes({});
      return;
    }

    const md5Hash = md5(text);
    const sha256Hash = sha256(text);

    setHashes({
      'MD5 (128-bit)': md5Hash,
      'SHA-256 (256-bit)': sha256Hash,
    });
  };

  const copyHash = (key: string, val: string) => {
    Clipboard.setString(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatHashReport = () => {
    return `ToolsPact Hash Checksum Report\nInput: ${inputText}\n\n${Object.entries(hashes)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n')}`;
  };

  const handleDownloadHashes = async () => {
    const report = formatHashReport();
    await downloadFileToDevice(report, 'checksums.txt', 'document');
  };

  const handleShareHashes = async () => {
    const report = formatHashReport();
    await shareFile(report, 'checksums.txt', 'Share Checksums');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Hash & Checksum Generator"
        subtitle="Generate MD5 & SHA-256 hashes offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: theme.textSecondary }]}>Text Input to Hash:</Text>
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

        {Object.entries(hashes).map(([algo, hashVal]) => (
          <View
            key={algo}
            style={[styles.hashCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={styles.hashCardHeader}>
              <Text style={[styles.algoTitle, { color: theme.accent }]}>{algo}</Text>
              <TouchableOpacity onPress={() => copyHash(algo, hashVal)} style={styles.copyBtn}>
                <Icon name={copiedKey === algo ? 'check' : 'copy'} size={16} color={copiedKey === algo ? theme.success : theme.accent} />
                <Text style={[styles.copyText, { color: copiedKey === algo ? theme.success : theme.accent }]}>
                  {copiedKey === algo ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.hashValue, { color: theme.textPrimary }]}
              value={hashVal}
              editable={false}
              multiline
            />
          </View>
        ))}

        {/* Dual Actions */}
        {Object.keys(hashes).length > 0 && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, { backgroundColor: '#10B981' }]}
              onPress={handleDownloadHashes}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download Checksums (.txt)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, { backgroundColor: theme.accent }]}
              onPress={handleShareHashes}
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
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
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
    fontSize: 14,
    minHeight: 90,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  hashCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  hashCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  algoTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copyText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  hashValue: {
    fontSize: 13,
    fontFamily: 'Courier',
    padding: 0,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 10,
  },
  dualBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  dualBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});

