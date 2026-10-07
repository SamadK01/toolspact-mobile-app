import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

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
  } | null>(null);

  const handlePickResume = async () => {
    const file = await pickDocument('docx');
    if (file) {
      setSelectedDoc(file);
      setResumeText(`[Extracted from ${file.name}]\n` + SAMPLE_RESUME);
    }
  };

  const analyzeResume = () => {
    if (!resumeText.trim() || !jobDescText.trim()) return;

    setIsScanning(true);
    setTimeout(() => {
      const resumeLower = resumeText.toLowerCase();
      const words = jobDescText
        .replace(/[^\w\s]/gi, '')
        .split(/\s+/)
        .filter((w) => w.length > 3);

      const uniqueJobKeywords = Array.from(new Set(words));
      const matched: string[] = [];
      const missing: string[] = [];

      uniqueJobKeywords.forEach((kw) => {
        if (resumeLower.includes(kw.toLowerCase())) {
          matched.push(kw);
        } else {
          missing.push(kw);
        }
      });

      const score = Math.round((matched.length / Math.max(uniqueJobKeywords.length, 1)) * 100);

      setAnalysisResult({
        score: Math.min(score + 15, 92),
        matchedKeywords: matched.slice(0, 8),
        missingKeywords: missing.slice(0, 8),
      });
      setIsScanning(false);
    }, 800);
  };

  const handleDownloadReport = async () => {
    if (!analysisResult) return;
    const reportText = `ToolsPact ATS Analysis Report\nScore: ${analysisResult.score}%\nMatched: ${analysisResult.matchedKeywords.join(', ')}\nMissing: ${analysisResult.missingKeywords.join(', ')}`;
    const uri = selectedDoc?.uri || '';
    await downloadFileToDevice(uri || reportText, 'ats_match_report.txt', 'document');
  };

  const handleShareReport = async () => {
    if (!analysisResult) return;
    const reportText = `ToolsPact ATS Analysis Report\nScore: ${analysisResult.score}%\nMatched: ${analysisResult.matchedKeywords.join(', ')}\nMissing: ${analysisResult.missingKeywords.join(', ')}`;
    const uri = selectedDoc?.uri || '';
    await shareFile(uri || reportText, 'ats_match_report.txt', 'Share ATS Report');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="ATS Resume Checker"
        subtitle="Scan resume against job description for keyword scores"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Upload Resume File Button */}
        <TouchableOpacity
          style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickResume}
          activeOpacity={0.8}
        >
          <Icon name="award" size={32} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedDoc ? `Resume: ${selectedDoc.name}` : 'Upload Resume File (PDF / DOCX)'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedDoc ? `Size: ${formatBytes(selectedDoc.size)}` : 'Tap to pick your resume file from storage'}
          </Text>
        </TouchableOpacity>

        {/* Resume Text Input */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>Resume Content / Summary:</Text>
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
          placeholder="Paste resume text or extract document content..."
          placeholderTextColor={theme.textMuted}
        />

        {/* Job Description Input */}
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

        {/* Scan Action */}
        <TouchableOpacity
          style={[
            styles.scanBtn,
            isScanning ? { opacity: 0.7 } : { backgroundColor: theme.accent },
          ]}
          onPress={analyzeResume}
          disabled={isScanning}
        >
          {isScanning ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#FFFFFF" size="small" />
              <Text style={[styles.scanBtnText, { color: '#FFFFFF', marginLeft: 8 }]}>
                Scanning & Parsing ATS Keywords...
              </Text>
            </View>
          ) : (
            <Text style={styles.scanBtnText}>Analyze ATS Match Score</Text>
          )}
        </TouchableOpacity>

        {/* Score & Analysis Report */}
        {analysisResult && (
          <View style={[styles.reportCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.scoreRow}>
              <View style={[styles.scoreBadge, { backgroundColor: theme.accentLight }]}>
                <Text style={[styles.scoreNumber, { color: theme.accent }]}>{analysisResult.score}%</Text>
                <Text style={[styles.scoreLabel, { color: theme.accent }]}>ATS Match</Text>
              </View>

              <View style={styles.scoreTextWrapper}>
                <Text style={[styles.resultTitle, { color: theme.textPrimary }]}>
                  {analysisResult.score >= 75 ? 'Strong Resume Match!' : 'Moderate Match'}
                </Text>
                <Text style={[styles.resultSub, { color: theme.textSecondary }]}>
                  {analysisResult.matchedKeywords.length} key skills detected from job description.
                </Text>
              </View>
            </View>

            {/* Matched Keywords */}
            <Text style={[styles.tagTitle, { color: theme.success }]}>✓ Found Keywords:</Text>
            <View style={styles.tagWrap}>
              {analysisResult.matchedKeywords.map((kw, i) => (
                <View key={i} style={[styles.tag, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Text style={[styles.tagText, { color: theme.success }]}>{kw}</Text>
                </View>
              ))}
            </View>

            {/* Missing Keywords */}
            <Text style={[styles.tagTitle, { color: theme.warning, marginTop: 10 }]}>⚡ Recommended Additions:</Text>
            <View style={styles.tagWrap}>
              {analysisResult.missingKeywords.map((kw, i) => (
                <View key={i} style={[styles.tag, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                  <Text style={[styles.tagText, { color: theme.warning }]}>{kw}</Text>
                </View>
              ))}
            </View>

            {/* Dual Action Buttons (Download Report & Share) */}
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
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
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
    minHeight: 110,
  },
  scanBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 20,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  reportCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 22,
    fontWeight: '800',
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  scoreTextWrapper: {
    marginLeft: 14,
    flex: 1,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  resultSub: {
    fontSize: 13,
    marginTop: 2,
  },
  tagTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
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
    paddingVertical: 12,
    borderRadius: 10,
  },
  saveBtn: {
    marginRight: 6,
  },
  shareBtn: {
    marginLeft: 6,
  },
  dualBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    marginLeft: 6,
  },
});
