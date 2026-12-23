import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes, readFileAsText } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'also', 'and', 'any', 'are', 'because',
  'been', 'before', 'being', 'below', 'between', 'both', 'but', 'can', 'could', 'did',
  'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has',
  'have', 'having', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'into',
  'its', 'itself', 'just', 'looking', 'more', 'most', 'must', 'need', 'needs', 'not',
  'now', 'off', 'once', 'only', 'other', 'our', 'ours', 'out', 'over', 'own', 'role',
  'same', 'seeking', 'should', 'some', 'such', 'team', 'than', 'that', 'the', 'their',
  'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those',
  'through', 'too', 'under', 'until', 'very', 'want', 'was', 'were', 'what', 'when',
  'where', 'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'work', 'working',
  'would', 'you', 'your', 'yours', 'years', 'experience', 'strong', 'skills', 'required',
]);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function resumeContainsKeyword(resumeLower: string, keyword: string): boolean {
  const kw = keyword.toLowerCase();
  const escaped = escapeRegex(kw);
  // Word-safe boundary check that also supports symbols like C++, C#, CI/CD, .NET
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
  return pattern.test(resumeLower);
}

const SAMPLE_RESUME = `Senior Mobile Software Engineer with 6+ years of experience building scalable iOS and Android applications.
Expert in React Native, TypeScript, JavaScript, State Management, REST APIs, and UI performance optimization.
Strong track record delivering high quality mobile apps to the Google Play Store and Apple App Store.`;

const SAMPLE_JOB_DESC = `We are looking for a Senior React Native Engineer to lead mobile client architecture.
Required Skills: React Native, TypeScript, Redux, CI/CD, Unit Testing (Jest), Mobile UI performance, Play Store Release.`;

export const AtsCheckerScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedDoc, setSelectedDoc] = useState<PickedFile | null>(null);
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME);
  const [jobDescText, setJobDescText] = useState(SAMPLE_JOB_DESC);
  const [isScanning, setIsScanning] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    score: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    wordCount: number;
  } | null>(null);

  const handlePickResume = async () => {
    const file = await pickDocument('resume');
    if (!file) return;
    setSelectedDoc(file);
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.txt') || lowerName.endsWith('.md')) {
      try {
        const text = await readFileAsText(file.uri);
        setResumeText(text);
        setAnalysisResult(null);
      } catch (e: any) {
        Alert.alert('Read Error', e?.message || 'Could not read text file.');
      }
    } else {
      Alert.alert(
        'Paste Text for Best Accuracy',
        `${file.name} is a binary document (${lowerName.split('.').pop()?.toUpperCase()}). For offline ATS accuracy, please paste your resume text into the box below.`
      );
    }
  };

  const analyzeResume = () => {
    if (!resumeText.trim() || !jobDescText.trim()) {
      Alert.alert('Missing Input', 'Please enter both your resume text and the target job description.');
      return;
    }

    setIsScanning(true);
    setTimeout(() => {
      const resumeLower = resumeText.toLowerCase();
      const rawTokens = jobDescText
        .replace(/[^a-zA-Z0-9+#/.-]+/g, ' ')
        .split(/\s+/)
        .map((w) => w.replace(/^[.-]+|[.-]+$/g, ''))
        .filter((w) => w.length >= 2 && !STOP_WORDS.has(w.toLowerCase()));

      const seen = new Set<string>();
      const uniqueJobKeywords: string[] = [];
      for (const token of rawTokens) {
        const key = token.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          uniqueJobKeywords.push(token);
        }
      }

      const matched: string[] = [];
      const missing: string[] = [];

      uniqueJobKeywords.forEach((kw) => {
        if (resumeContainsKeyword(resumeLower, kw)) {
          matched.push(kw);
        } else {
          missing.push(kw);
        }
      });

      const score = Math.round((matched.length / Math.max(uniqueJobKeywords.length, 1)) * 100);
      const wordCount = resumeText.trim().split(/\s+/).length;

      setAnalysisResult({
        score,
        matchedKeywords: matched.slice(0, 14),
        missingKeywords: missing.slice(0, 14),
        wordCount,
      });
      setIsScanning(false);
    }, 250);
  };

  const buildReportText = () => {
    if (!analysisResult) return '';
    return [
      'ToolsPact ATS Resume Match Report',
      `Resume File: ${selectedDoc?.name || 'Pasted Text'}`,
      `Resume Word Count: ${analysisResult.wordCount}`,
      `ATS Keyword Match Score: ${analysisResult.score}%`,
      '',
      `Matched Keywords (${analysisResult.matchedKeywords.length}):`,
      analysisResult.matchedKeywords.join(', ') || 'None',
      '',
      `Missing Keywords (${analysisResult.missingKeywords.length}):`,
      analysisResult.missingKeywords.join(', ') || 'None',
    ].join('\n');
  };

  const handleDownloadReport = async () => {
    if (!analysisResult) return;
    await downloadFileToDevice(buildReportText(), 'ats_match_report.txt', 'document');
  };

  const handleShareReport = async () => {
    if (!analysisResult) return;
    await shareFile(buildReportText(), 'ats_match_report.txt', 'Share ATS Report');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="ATS Resume Checker"
        subtitle="Score resume keywords against a job description"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickResume}
          activeOpacity={0.8}
        >
          <Icon name="award" size={32} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedDoc ? `Loaded: ${selectedDoc.name}` : 'Import Resume Text File (.TXT / .MD)'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedDoc ? `Size: ${formatBytes(selectedDoc.size)}` : 'Or paste your resume text directly below'}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.label, { color: theme.textSecondary }]}>Resume Content:</Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          value={resumeText}
          onChangeText={setResumeText}
          placeholder="Paste resume text here..."
          placeholderTextColor={theme.textMuted}
        />

        <Text style={[styles.label, { color: theme.textSecondary, marginTop: 12 }]}>
          Target Job Description:
        </Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          value={jobDescText}
          onChangeText={setJobDescText}
          placeholder="Paste target job description and required skills..."
          placeholderTextColor={theme.textMuted}
        />

        <TouchableOpacity
          style={[styles.scanBtn, isScanning ? { opacity: 0.7 } : { backgroundColor: theme.accent }]}
          onPress={analyzeResume}
          disabled={isScanning}
        >
          {isScanning ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.scanBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Analyzing Keywords...
              </Text>
            </View>
          ) : (
            <Text style={styles.scanBtnText}>Analyze ATS Match Score</Text>
          )}
        </TouchableOpacity>

        {analysisResult && (
          <View style={[styles.reportCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.scoreRow}>
              <View style={[styles.scoreBadge, { backgroundColor: theme.accentLight }]}>
                <Text style={[styles.scoreNumber, { color: theme.accent }]}>{analysisResult.score}%</Text>
                <Text style={[styles.scoreLabel, { color: theme.accent }]}>ATS Match</Text>
              </View>

              <View style={styles.scoreTextWrapper}>
                <Text style={[styles.resultTitle, { color: theme.textPrimary }]}>
                  {analysisResult.score >= 70
                    ? 'Strong Match!'
                    : analysisResult.score >= 45
                    ? 'Moderate Match'
                    : 'Needs Keyword Tailoring'}
                </Text>
                <Text style={[styles.resultSub, { color: theme.textSecondary }]}>
                  {analysisResult.matchedKeywords.length} matched · {analysisResult.missingKeywords.length} missing ·{' '}
                  {analysisResult.wordCount} words
                </Text>
              </View>
            </View>

            <Text style={[styles.tagTitle, { color: theme.success }]}>✓ Matched Keywords:</Text>
            <View style={styles.tagWrap}>
              {analysisResult.matchedKeywords.length > 0 ? (
                analysisResult.matchedKeywords.map((kw, i) => (
                  <View key={i} style={[styles.tag, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                    <Text style={[styles.tagText, { color: theme.success }]}>{kw}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ color: theme.textMuted, fontSize: 12 }}>No keywords matched yet.</Text>
              )}
            </View>

            <Text style={[styles.tagTitle, { color: theme.warning, marginTop: 10 }]}>
              ⚡ Missing Keywords to Consider:
            </Text>
            <View style={styles.tagWrap}>
              {analysisResult.missingKeywords.length > 0 ? (
                analysisResult.missingKeywords.map((kw, i) => (
                  <View key={i} style={[styles.tag, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                    <Text style={[styles.tagText, { color: theme.warning }]}>{kw}</Text>
                  </View>
                ))
              ) : (
                <Text style={{ color: theme.success, fontSize: 12 }}>All detected keywords matched!</Text>
              )}
            </View>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownloadReport}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download Report</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShareReport}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share Report</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 18, paddingBottom: 32, width: '100%', maxWidth: 680, alignSelf: 'center' },
  uploadBox: { borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center', marginBottom: 16 },
  uploadTitle: { fontSize: 14, fontWeight: '700', marginTop: 6, textAlign: 'center' },
  uploadSubtitle: { fontSize: 12, marginTop: 2, textAlign: 'center' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 13, minHeight: 110 },
  scanBtn: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 16, marginBottom: 20 },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  scanBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  reportCard: { borderRadius: 16, borderWidth: 1, padding: 16 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  scoreBadge: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  scoreNumber: { fontSize: 22, fontWeight: '800' },
  scoreLabel: { fontSize: 10, fontWeight: '700' },
  scoreTextWrapper: { marginLeft: 14, flex: 1 },
  resultTitle: { fontSize: 17, fontWeight: '700' },
  resultSub: { fontSize: 12, marginTop: 2 },
  tagTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 6 },
  tagText: { fontSize: 12, fontWeight: '600' },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10 },
  saveBtn: { marginRight: 6 },
  shareBtn: { marginLeft: 6 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
});
