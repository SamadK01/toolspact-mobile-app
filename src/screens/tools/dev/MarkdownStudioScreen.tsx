import React, { useState, useMemo } from 'react';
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
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const INITIAL_MARKDOWN = `# Welcome to ToolsPact Markdown Studio 🚀

ToolsPact is a **powerful** local mobile utility suite.

## Features:
- ⚡ 100% Offline processing
- 🔒 Zero server file uploads
- 📱 Native React Native UI

### Sample Quote:
> "Privacy and speed in the palm of your hand."

---

Try editing this markdown text live!
`;

export const MarkdownStudioScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [markdown, setMarkdown] = useState(INITIAL_MARKDOWN);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'html'>('editor');
  const [copied, setCopied] = useState(false);

  // Convert simple markdown formatting to HTML text
  const htmlResult = useMemo(() => {
    let html = markdown
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/`([^`]+)`/gim, '<code>$1</code>')
      .replace(/^\- (.*$)/gim, '<li>$1</li>')
      .replace(/\n$/gim, '<br />');

    return html;
  }, [markdown]);

  const wordCount = useMemo(() => {
    const trimmed = markdown.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [markdown]);

  const charCount = markdown.length;

  const copyContent = (text: string) => {
    Clipboard.setString(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    const content = activeTab === 'html' ? htmlResult : markdown;
    const ext = activeTab === 'html' ? 'html' : 'md';
    await downloadFileToDevice(content, `document.${ext}`, 'document');
  };

  const handleShare = async () => {
    const content = activeTab === 'html' ? htmlResult : markdown;
    const ext = activeTab === 'html' ? 'html' : 'md';
    await shareFile(content, `document.${ext}`, 'Share Document');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Markdown Studio"
        subtitle="Edit Markdown, live preview & HTML export"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity onPress={() => copyContent(activeTab === 'html' ? htmlResult : markdown)} style={styles.headerBtn}>
            <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? theme.success : theme.accent} />
          </TouchableOpacity>
        }
      />

      {/* Tabs */}
      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'editor' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('editor')}
        >
          <Text style={[styles.tabText, activeTab === 'editor' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Editor
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'preview' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('preview')}
        >
          <Text style={[styles.tabText, activeTab === 'preview' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Formatted Text
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'html' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('html')}
        >
          <Text style={[styles.tabText, activeTab === 'html' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            HTML Output
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      <View style={[styles.statsRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
        <Text style={[styles.statText, { color: theme.textSecondary }]}>
          Words: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{wordCount}</Text>
        </Text>
        <Text style={[styles.statText, { color: theme.textSecondary }]}>
          Characters: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{charCount}</Text>
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Dual Actions Bar */}
        <View style={styles.dualActionRow}>
          <TouchableOpacity
            style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
            onPress={handleDownload}
          >
            <Icon name="download" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Download File</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
            onPress={handleShare}
          >
            <Icon name="share" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>Share Document</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'editor' && (
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
            ]}
            multiline
            numberOfLines={18}
            textAlignVertical="top"
            value={markdown}
            onChangeText={setMarkdown}
            placeholder="Type your markdown content here..."
            placeholderTextColor={theme.textMuted}
            autoCapitalize="none"
          />
        )}

        {activeTab === 'preview' && (
          <View style={[styles.previewBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            {markdown.split('\n').map((line, idx) => {
              if (line.startsWith('# ')) {
                return (
                  <Text key={idx} style={[styles.h1, { color: theme.textPrimary }]}>
                    {line.replace('# ', '')}
                  </Text>
                );
              }
              if (line.startsWith('## ')) {
                return (
                  <Text key={idx} style={[styles.h2, { color: theme.textPrimary }]}>
                    {line.replace('## ', '')}
                  </Text>
                );
              }
              if (line.startsWith('### ')) {
                return (
                  <Text key={idx} style={[styles.h3, { color: theme.textPrimary }]}>
                    {line.replace('### ', '')}
                  </Text>
                );
              }
              if (line.startsWith('> ')) {
                return (
                  <View key={idx} style={[styles.quoteBox, { borderColor: theme.accent }]}>
                    <Text style={[styles.quoteText, { color: theme.textSecondary }]}>
                      {line.replace('> ', '')}
                    </Text>
                  </View>
                );
              }
              if (line.startsWith('- ')) {
                return (
                  <Text key={idx} style={[styles.listItem, { color: theme.textPrimary }]}>
                    • {line.replace('- ', '')}
                  </Text>
                );
              }
              return (
                <Text key={idx} style={[styles.paragraph, { color: theme.textPrimary }]}>
                  {line}
                </Text>
              );
            })}
          </View>
        )}

        {activeTab === 'html' && (
          <TextInput
            style={[
              styles.textArea,
              { backgroundColor: theme.card, color: theme.textPrimary, borderColor: theme.border },
            ]}
            multiline
            numberOfLines={18}
            editable={false}
            textAlignVertical="top"
            value={htmlResult}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBtn: {
    padding: 6,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  statText: {
    fontSize: 12,
  },
  content: {
    padding: 20,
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
    paddingVertical: 12,
    borderRadius: 10,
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
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Courier',
    minHeight: 350,
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 350,
  },
  h1: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    marginTop: 6,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 6,
  },
  h3: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 4,
  },
  quoteBox: {
    borderLeftWidth: 4,
    paddingLeft: 10,
    marginVertical: 8,
  },
  quoteText: {
    fontStyle: 'italic',
    fontSize: 13,
  },
  listItem: {
    fontSize: 14,
    marginLeft: 8,
    marginVertical: 2,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    marginVertical: 4,
  },
});
