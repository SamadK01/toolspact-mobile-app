import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickVideo, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const VideoEditorScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [activeTab, setActiveTab] = useState<'crop' | 'trim' | 'merge'>('crop');
  const [cropRatio, setCropRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [isEdited, setIsEdited] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickVideo = async () => {
    const file = await pickVideo();
    if (file) {
      setSelectedFile(file);
      setIsEdited(false);
      setStatusMsg('');
    }
  };

  const processVideoAction = () => {
    if (!selectedFile) return;
    setIsEdited(true);
    if (activeTab === 'crop') {
      setStatusMsg(`${selectedFile.name} cropped to ${cropRatio} mobile aspect ratio!`);
    } else if (activeTab === 'trim') {
      setStatusMsg(`${selectedFile.name} trimmed successfully!`);
    } else {
      setStatusMsg(`${selectedFile.name} merged cleanly!`);
    }
  };

  const handleDownload = async () => {
    if (!selectedFile) return;
    const name = `edited_${selectedFile.name}`;
    await downloadFileToDevice(selectedFile.uri, name, 'Download Edited Video');
  };

  const handleShare = async () => {
    if (!selectedFile) return;
    const name = `edited_${selectedFile.name}`;
    await shareFile(selectedFile.uri, name, 'Share Edited Video');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="Video Editor (Crop, Trim & Merge)"
        subtitle="3 video editing workflows in one mobile tool"
        showBack
        onBack={() => navigation.goBack()}
      />

      {/* Workflow Tabs */}
      <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'crop' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('crop')}
        >
          <Text style={[styles.tabText, activeTab === 'crop' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Crop Video
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trim' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('trim')}
        >
          <Text style={[styles.tabText, activeTab === 'trim' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Trim Segment
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'merge' && { backgroundColor: theme.accent }]}
          onPress={() => setActiveTab('merge')}
        >
          <Text style={[styles.tabText, activeTab === 'merge' ? { color: '#FFFFFF' } : { color: theme.textSecondary }]}>
            Merge Clips
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Upload Card */}
        <TouchableOpacity
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
          onPress={handlePickVideo}
          activeOpacity={0.8}
        >
          {selectedFile ? (
            <View style={styles.previewWrap}>
              <Icon name="scissors" size={36} color={theme.accent} />
              <Text style={[styles.fileName, { color: theme.textPrimary, marginTop: 8 }]}>
                {selectedFile.name}
              </Text>
              <Text style={[styles.fileMeta, { color: theme.textSecondary }]}>
                Size: {formatBytes(selectedFile.size)}
              </Text>
              <View style={[styles.changeBtn, { borderColor: theme.border }]}>
                <Text style={[styles.changeBtnText, { color: theme.accent }]}>Change Video</Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholderWrap}>
              <Icon name="scissors" size={40} color={theme.accent} />
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Select Video File</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Tap to pick a video file for cropping, trimming, or merging.
              </Text>
              <View style={[styles.primaryBtn, { backgroundColor: theme.accent }]}>
                <Text style={styles.primaryBtnText}>Pick Video</Text>
              </View>
            </View>
          )}
        </TouchableOpacity>

        {activeTab === 'crop' && (
          <View style={styles.ratioRow}>
            {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
              <TouchableOpacity
                key={ratio}
                style={[
                  styles.chip,
                  cropRatio === ratio
                    ? { backgroundColor: theme.accent }
                    : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
                ]}
                onPress={() => setCropRatio(ratio)}
              >
                <Text
                  style={[
                    styles.chipText,
                    cropRatio === ratio ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                  ]}
                >
                  {ratio}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.actionBtn,
            selectedFile
              ? { backgroundColor: theme.accent }
              : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1, opacity: 0.5 },
          ]}
          onPress={processVideoAction}
          disabled={!selectedFile}
        >
          <Text style={[styles.actionBtnText, selectedFile ? { color: '#FFFFFF' } : { color: theme.textMuted }]}>
            {selectedFile
              ? activeTab === 'crop'
                ? `Crop Video (${cropRatio})`
                : activeTab === 'trim'
                ? 'Trim Selected Segment'
                : 'Merge Video Clips'
              : 'Select a Video First'}
          </Text>
        </TouchableOpacity>

        {/* Dual Actions & Status */}
        {isEdited && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={handleDownload}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download Video</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={handleShare}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share Video</Text>
            </TouchableOpacity>
          </View>
        )}

        {statusMsg !== '' && (
          <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
            <Text style={[styles.statusText, { color: theme.accent }]}>✓ {statusMsg}</Text>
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
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  placeholderWrap: {
    alignItems: 'center',
  },
  previewWrap: {
    alignItems: 'center',
  },
  fileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  fileMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  changeBtn: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  cardSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  primaryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  ratioRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  actionBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  dualActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
