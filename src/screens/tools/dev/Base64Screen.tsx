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
import { utf8ToBase64, base64ToUtf8 } from '../../../utils/cryptoUtils';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const Base64Screen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [inputText, setInputText] = useState('Hello ToolsPact Mobile!');
  const [outputText, setOutputText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const processText = (text: string, currentMode: 'encode' | 'decode') => {
    setInputText(text);
    if (!text.trim()) {
      setOutputText('');
      setErrorMsg('');
      return;
    }

    try {
      if (currentMode === 'encode') {
        const result = utf8ToBase64(text);
        setOutputText(result);
        setErrorMsg('');
      } else {
        const result = base64ToUtf8(text);
        setOutputText(result);
        setErrorMsg('');
      }
    } catch (e: any) {
      setErrorMsg('Invalid Base64 string input');
      setOutputText('');
    }
  };

  const handleModeSwitch = (newMode: 'encode' | 'decode') => {
    setMode(newMode);
    if (outputText && !errorMsg) {
      setInputText(outputText);
      processText(outputText, newMode);
    } else {
      processText(inputText, newMode);
    }
  };

  const copyToClipboard = () => {
    if (!outputText) return;
    Clipboard.setString(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!outputText) return;
    const fileName = mode === 'encode' ? 'base64_encoded.txt' : 'base64_decoded.txt';
    await downloadFileToDevice(outputText, fileName, 'document');
  };

  const handleShare = async () => {
    if (!outputText) return;
    const fileName = mode === 'encode' ? 'base64_encoded.txt' : 'base64_decoded.txt';
    await shareFile(outputText, fileName, 'Share Base64 Result');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Base64 Encoder / Decoder"
        subtitle="Convert text to Base64 and back offline"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Mode Selector */}
        <View style={[styles.modeBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'encode' && { backgroundColor: theme.accent }]}
            onPress={() => handleModeSwitch('encode')}
          >
            <Text style={[styles.modeTabText, mode === 'encode' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
              Encode to Base64
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeTab, mode === 'decode' && { backgroundColor: theme.accent }]}
            onPress={() => handleModeSwitch('decode')}
          >
            <Text style={[styles.modeTabText, mode === 'decode' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
              Decode from Base64
            </Text>
          </TouchableOpacity>
        </View>

        {/* Input Box */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {mode === 'encode' ? 'Plain Text Input:' : 'Base64 Encoded Input:'}
          </Text>
          <TouchableOpacity
            onPress={() => {
              setInputText('');
              setOutputText('');
              setErrorMsg('');
            }}
          >
            <Text style={[styles.clearText, { color: theme.textMuted }]}>Clear</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          value={inputText}
          onChangeText={(text) => processText(text, mode)}
          placeholder={mode === 'encode' ? 'Type text to encode...' : 'Paste Base64 encoded string here...'}
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Error Notification */}
        {errorMsg !== '' && (
          <View style={[styles.errorBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)', borderColor: theme.error }]}>
            <Text style={[styles.errorText, { color: theme.error }]}>⚠️ {errorMsg}</Text>
          </View>
        )}

        {/* Output Box */}
        {outputText !== '' && (
          <View style={styles.outputSection}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                {mode === 'encode' ? 'Base64 Result:' : 'Decoded Plain Text:'}
              </Text>
              <TouchableOpacity onPress={copyToClipboard} style={styles.copyBtn}>
                <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.success : theme.accent} />
                <Text style={[styles.copyBtnText, { color: copied ? theme.success : theme.accent }]}>
                  {copied ? 'Copied!' : 'Copy Result'}
                </Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.textArea,
                styles.outputArea,
                { backgroundColor: theme.card, color: theme.textPrimary, borderColor: theme.border },
              ]}
              multiline
              numberOfLines={8}
              editable={false}
              textAlignVertical="top"
              value={outputText}
            />

            {/* Dual Action Buttons (Download File & Share Result) */}
            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download Text</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShare}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share Text</Text>
              </TouchableOpacity>
            </View>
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
  modeBar: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    marginBottom: 20,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  clearText: {
    fontSize: 12,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    fontFamily: 'Courier',
    minHeight: 140,
  },
  errorBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  outputSection: {
    marginTop: 20,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  copyBtnText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  outputArea: {
    minHeight: 140,
    marginBottom: 16,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
});
