import React, { useState, useMemo } from 'react';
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
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const INITIAL_MARKDOWN = `# Welcome to ToolsPact Markdown Studio

ToolsPact is a **powerful** and *private* local mobile utility suite.

## Features:
- 100% Offline processing
- Zero server file uploads
- Supports \`inline code\` and [links](https://tools.wskcommerce.com/)

### Sample Quote:
> "Privacy and speed in the palm of your hand."

---

Try editing this markdown text live!
`;

function markdownToHtml(md: string): string {
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const formatInline = (text: string) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');

  const lines = md.split('\n');
  const out: string[] = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (/^---+$/.test(line.trim())) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push('<hr />');
    } else if (line.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${formatInline(line.slice(4))}</h3>`);
    } else if (line.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${formatInline(line.slice(3))}</h2>`);
    } else if (line.startsWith('# ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h1>${formatInline(line.slice(2))}</h1>`);
    } else if (line.startsWith('> ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<blockquote>${formatInline(line.slice(2))}</blockquote>`);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`  <li>${formatInline(line.slice(2))}</li>`);
    } else if (line.trim() === '') {
      if (inList) { out.push('</ul>'); inList = false; }
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${formatInline(line)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

export const MarkdownStudioScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [markdown, setMarkdown] = useState(INITIAL_MARKDOWN);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'html'>('editor');
  const [copied, setCopied] = useState(false);

  const htmlResult = useMemo(() => markdownToHtml(markdown), [markdown]);

  const wordCount = useMemo(() => {
    const plain = markdown
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^[-*>]\s+/gm, '')
      .replace(/^---+$/gm, '')
      .replace(/[*`_~]/g, '')
      .trim();
    return plain ? plain.split(/\s+/).filter(Boolean).length : 0;
  }, [markdown]);

  const charCount = markdown.length;
  const lineCount = markdown ? markdown.split('\n').length : 0;
  const readTimeMin = Math.max(1, Math.ceil(wordCount / 200));

  const copyContent = (text: string) => {
    Clipboard.setString(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fullHtmlDoc = `<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8" /><title>ToolsPact Document</title></head>\n<body>\n${htmlResult}\n</body>\n</html>`;

  const handleDownload = async () => {
    const content = activeTab === 'html' ? fullHtmlDoc : markdown;
    const ext = activeTab === 'html' ? 'html' : 'md';
    await downloadFileToDevice(content, `document.${ext}`, 'document');
  };

  const handleShare = async () => {
    const content = activeTab === 'html' ? fullHtmlDoc : markdown;
    const ext = activeTab === 'html' ? 'html' : 'md';
    await shareFile(content, `document.${ext}`, 'Share Document');
  };

  const renderInlineText = (text: string, baseStyle: any) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return (
      <Text style={baseStyle}>
        {parts.map((part, i) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <Text key={i} style={{ fontWeight: '800' }}>{part.slice(2, -2)}</Text>;
          }
          if (part.startsWith('*') && part.endsWith('*')) {
            return <Text key={i} style={{ fontStyle: 'italic' }}>{part.slice(1, -1)}</Text>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <Text
                key={i}
                style={{ fontFamily: 'Courier', backgroundColor: theme.accentLight, color: theme.accent }}
              >
                {` ${part.slice(1, -1)} `}
              </Text>
            );
          }
          return part;
        })}
      </Text>
    );
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Markdown Studio"
        subtitle="Edit Markdown, live preview & HTML export"
        showBack
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            onPress={() => copyContent(activeTab === 'html' ? htmlResult : markdown)}
            style={styles.headerBtn}
          >
            <Icon name={copied ? 'check' : 'copy'} size={20} color={copied ? theme.success : theme.accent} />
          </TouchableOpacity>
        }
      />

      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        {(['editor', 'preview', 'html'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && { backgroundColor: theme.accent }]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
              {tab === 'editor' ? 'Editor' : tab === 'preview' ? 'Preview' : 'HTML Output'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.statsRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
        <Text style={[styles.statText, { color: theme.textSecondary }]}>
          Words: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{wordCount}</Text>
        </Text>
        <Text style={[styles.statText, { color: theme.textSecondary }]}>
          Chars: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{charCount}</Text>
        </Text>
        <Text style={[styles.statText, { color: theme.textSecondary }]}>
          Lines: <Text style={{ color: theme.textPrimary, fontWeight: '700' }}>{lineCount}</Text> · ~{readTimeMin}m
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.dualActionRow}>
          <TouchableOpacity
            style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
            onPress={handleDownload}
          >
            <Icon name="download" size={18} color="#FFFFFF" />
            <Text style={styles.dualBtnText}>
              Download {activeTab === 'html' ? '.HTML' : '.MD'}
            </Text>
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
              if (/^---+$/.test(line.trim())) {
                return <View key={idx} style={[styles.hr, { backgroundColor: theme.border }]} />;
              }
              if (line.startsWith('# ')) {
                return <View key={idx}>{renderInlineText(line.slice(2), [styles.h1, { color: theme.textPrimary }])}</View>;
              }
              if (line.startsWith('## ')) {
                return <View key={idx}>{renderInlineText(line.slice(3), [styles.h2, { color: theme.textPrimary }])}</View>;
              }
              if (line.startsWith('### ')) {
                return <View key={idx}>{renderInlineText(line.slice(4), [styles.h3, { color: theme.textPrimary }])}</View>;
              }
              if (line.startsWith('> ')) {
                return (
                  <View key={idx} style={[styles.quoteBox, { borderColor: theme.accent }]}>
                    {renderInlineText(line.slice(2), [styles.quoteText, { color: theme.textSecondary }])}
                  </View>
                );
              }
              if (line.startsWith('- ') || line.startsWith('* ')) {
                return <View key={idx}>{renderInlineText(`• ${line.slice(2)}`, [styles.listItem, { color: theme.textPrimary }])}</View>;
              }
              if (line.trim() === '') {
                return <View key={idx} style={{ height: 8 }} />;
              }
              return <View key={idx}>{renderInlineText(line, [styles.paragraph, { color: theme.textPrimary }])}</View>;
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
  container: { flex: 1 },
  headerBtn: { padding: 6 },
  tabBar: { flexDirection: 'row', marginHorizontal: 20, marginTop: 10, borderRadius: 12, borderWidth: 1, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  tabText: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8, marginHorizontal: 20, marginTop: 10, borderRadius: 8, borderWidth: 1 },
  statText: { fontSize: 12 },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 14, fontFamily: 'Courier', minHeight: 350 },
  previewBox: { borderWidth: 1, borderRadius: 12, padding: 16, minHeight: 350 },
  hr: { height: 1, marginVertical: 12 },
  h1: { fontSize: 22, fontWeight: '800', marginBottom: 10, marginTop: 6 },
  h2: { fontSize: 18, fontWeight: '700', marginBottom: 8, marginTop: 6 },
  h3: { fontSize: 15, fontWeight: '700', marginBottom: 6, marginTop: 4 },
  quoteBox: { borderLeftWidth: 4, paddingLeft: 10, marginVertical: 8 },
  quoteText: { fontStyle: 'italic', fontSize: 13 },
  listItem: { fontSize: 14, marginLeft: 8, marginVertical: 2 },
  paragraph: { fontSize: 14, lineHeight: 20, marginVertical: 4 },
});
