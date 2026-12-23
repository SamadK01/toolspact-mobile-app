import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { utf8ByteLength } from '../../../utils/cryptoUtils';
import { formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

function inspectJsonStructure(val: any, depth = 1): { keys: number; maxDepth: number } {
  if (val === null || typeof val !== 'object') return { keys: 0, maxDepth: depth };
  if (Array.isArray(val)) {
    return val.reduce(
      (acc, item) => {
        const sub = inspectJsonStructure(item, depth + 1);
        return { keys: acc.keys + sub.keys, maxDepth: Math.max(acc.maxDepth, sub.maxDepth) };
      },
      { keys: 0, maxDepth: depth }
    );
  }
  const entries = Object.entries(val);
  return entries.reduce(
    (acc, [, v]) => {
      const sub = inspectJsonStructure(v, depth + 1);
      return { keys: acc.keys + sub.keys, maxDepth: Math.max(acc.maxDepth, sub.maxDepth) };
    },
    { keys: entries.length, maxDepth: depth }
  );
}

export const JsonFormatterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [inputJson, setInputJson] = useState('{"name":"ToolsPact","version":"1.0","active":true,"features":["JSON","Base64","Hash","Markdown"]}');
  const [outputJson, setOutputJson] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [indentSpaces, setIndentSpaces] = useState<number>(2);
  const [copied, setCopied] = useState(false);

  const jsonStats = useMemo(() => {
    const trimmed = inputJson.trim();
    if (!trimmed) return null;
    const bytes = utf8ByteLength(inputJson);
    try {
      const parsed = JSON.parse(trimmed);
      const { keys, maxDepth } = inspectJsonStructure(parsed);
      return { valid: true, bytes, keys, maxDepth };
    } catch {
      return { valid: false, bytes, keys: 0, maxDepth: 0 };
    }
  }, [inputJson]);

  const formatJson = (indent: number) => {
    if (!inputJson.trim()) {
      setOutputJson('');
      setErrorMsg('');
      return;
    }
    try {
      const parsed = JSON.parse(inputJson);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutputJson(formatted);
      setErrorMsg('');
    } catch (e: any) {
      setErrorMsg(e.message || 'Invalid JSON syntax');
    }
  };

  const minifyJson = () => {
    if (!inputJson.trim()) {
      setOutputJson('');
      setErrorMsg('');
      return;
    }
    try {
      const parsed = JSON.parse(inputJson);
      const minified = JSON.stringify(parsed);
      setOutputJson(minified);
      setErrorMsg('');
    } catch (e: any) {
      setErrorMsg(e.message || 'Invalid JSON syntax');
    }
  };

  const copyToClipboard = () => {
    const textToCopy = outputJson || inputJson;
    if (!textToCopy) return;
    Clipboard.setString(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    const jsonToSave = outputJson || inputJson;
    if (!jsonToSave) return;
    await downloadFileToDevice(jsonToSave, 'data.json', 'document');
  };

  const handleShare = async () => {
    const jsonToShare = outputJson || inputJson;
    if (!jsonToShare) return;
    await shareFile(jsonToShare, 'data.json', 'Share JSON File');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="JSON Formatter"
        subtitle="Format, validate & minify JSON"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={copyToClipboard} style={styles.headerBtn}>
            <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? theme.success : theme.accent} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* Action Controls Bar */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.accent }]}
            onPress={() => formatJson(indentSpaces)}
          >
            <Text style={styles.actionBtnText}>Beautify JSON</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtnOutline, { borderColor: theme.border, backgroundColor: theme.card }]}
            onPress={minifyJson}
          >
            <Text style={[styles.actionBtnOutlineText, { color: theme.textPrimary }]}>Minify</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.clearBtn, { borderColor: theme.border, backgroundColor: theme.card }]}
            onPress={() => {
              setInputJson('');
              setOutputJson('');
              setErrorMsg('');
            }}
          >
            <Icon name="clear" size={18} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Indent selector */}
        <View style={styles.indentRow}>
          <Text style={[styles.indentLabel, { color: theme.textSecondary }]}>Spacing:</Text>
          {[2, 4].map((spaces) => (
            <TouchableOpacity
              key={spaces}
              style={[
                styles.indentChip,
                indentSpaces === spaces
                  ? { backgroundColor: theme.accent }
                  : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
              ]}
              onPress={() => {
                setIndentSpaces(spaces);
                if (outputJson) formatJson(spaces);
              }}
            >
              <Text
                style={[
                  styles.indentChipText,
                  indentSpaces === spaces ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                ]}
              >
                {spaces} Spaces
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live JSON Stats Bar */}
        {jsonStats && (
          <View style={[styles.statsBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.statPill, { color: jsonStats.valid ? theme.success : theme.error }]}>
              {jsonStats.valid ? '✓ Valid JSON' : '✗ Invalid JSON'}
            </Text>
            <Text style={[styles.statPill, { color: theme.textSecondary }]}>
              {formatBytes(jsonStats.bytes)}
              {jsonStats.valid ? ` · ${jsonStats.keys} keys · depth ${jsonStats.maxDepth}` : ''}
            </Text>
          </View>
        )}

        {/* Syntax Error Alert */}
        {errorMsg !== '' && (
          <View style={[styles.errorBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)', borderColor: theme.error }]}>
            <Text style={[styles.errorText, { color: theme.error }]}>⚠️ {errorMsg}</Text>
          </View>
        )}

        {/* Input Box */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>JSON Input / Source:</Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
          value={inputJson}
          onChangeText={(text) => {
            setInputJson(text);
            setErrorMsg('');
          }}
          placeholder="Paste or type raw JSON here..."
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Dual Actions (Download JSON & Share) */}
        <View style={styles.dualActionRow}>
          <TouchableOpacity
            style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
            onPress={handleDownload}
          >
            <Icon name="download" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Download JSON</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
            onPress={handleShare}
          >
            <Icon name="share" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Share JSON</Text>
          </TouchableOpacity>
        </View>

        {/* Formatted Output Box */}
        {outputJson !== '' && (
          <>
            <View style={styles.outputHeader}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Formatted Output:</Text>
              <TouchableOpacity onPress={copyToClipboard} style={styles.inlineCopyBtn}>
                <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.success : theme.accent} />
                <Text style={[styles.inlineCopyText, { color: copied ? theme.success : theme.accent }]}>
                  {copied ? 'Copied!' : 'Copy'}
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
              numberOfLines={12}
              editable={false}
              textAlignVertical="top"
              value={outputJson}
            />
          </>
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
    padding: 18,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  statsBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
    gap: 6,
  },
  statPill: {
    fontSize: 12,
    fontWeight: '700',
  },
  headerBtn: {
    padding: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginRight: 8,
  },
  actionBtnOutlineText: {
    fontWeight: '600',
    fontSize: 14,
  },
  clearBtn: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  indentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  indentLabel: {
    fontSize: 13,
    marginRight: 8,
  },
  indentChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginRight: 6,
  },
  indentChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  errorBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: {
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
    minHeight: 140,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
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
  outputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 6,
  },
  inlineCopyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineCopyText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  outputArea: {
    minHeight: 180,
  },
});
