import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as XLSX from 'xlsx';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import {
  pickDocument,
  PickedFile,
  formatBytes,
  readFileAsText,
  writeBase64ToCache,
} from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const SAMPLE_CSV = `ID,Product,Category,Price,Rating
1,Wireless Headphones,Audio,$79.99,4.8
2,Smart Watch,Wearables,$149.00,4.5
3,Portable Speaker,Audio,$49.50,4.6
4,Fitness Tracker,Wearables,$39.99,4.2`;

const ROW_BATCH = 20;

export const CsvToXlsxScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const allRowsRef = useRef<any[][]>([]);
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [previewRows, setPreviewRows] = useState<any[][]>([]);
  const [isLoadingMoreRows, setIsLoadingMoreRows] = useState(false);
  const [stats, setStats] = useState<{ rows: number; cols: number; cells: number } | null>(null);
  const [xlsxOutput, setXlsxOutput] = useState<{ uri: string; size: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const handlePickCsv = async () => {
    const file = await pickDocument('spreadsheet');
    if (!file) return;
    try {
      const content = await readFileAsText(file.uri);
      setSelectedFile(file);
      setCsvText(content);
      setXlsxOutput(null);
      setStatusMsg(`Loaded ${file.name} (${formatBytes(content.length)}). Tap Parse & Build XLSX.`);
    } catch (e: any) {
      Alert.alert('Read Error', e?.message || 'Could not read CSV file.');
    }
  };

  const parseCsvToWorkbook = async () => {
    if (!csvText.trim()) return;

    try {
      const wb = XLSX.read(csvText, { type: 'string' });
      const sheetName = wb.SheetNames[0] || 'Sheet1';
      const ws = wb.Sheets[sheetName];
      const jsonRows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 });

      const xlsxBase64: string = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
      const outName = selectedFile
        ? `${selectedFile.name.replace(/\.[^/.]+$/, '')}.xlsx`
        : 'spreadsheet.xlsx';
      const saved = await writeBase64ToCache(xlsxBase64, outName);

      const maxCols = jsonRows.reduce((max, r) => Math.max(max, Array.isArray(r) ? r.length : 0), 0);
      const nonEmptyCells = jsonRows.reduce(
        (sum, r) => sum + (Array.isArray(r) ? r.filter((c) => c !== undefined && c !== null && String(c).trim() !== '').length : 0),
        0
      );

      allRowsRef.current = jsonRows;
      setPreviewRows(jsonRows.slice(0, ROW_BATCH));
      setStats({
        rows: jsonRows.length,
        cols: maxCols,
        cells: nonEmptyCells,
      });
      setXlsxOutput(saved);
      setStatusMsg(`Built real Excel workbook (${formatBytes(saved.size)}) — ready to download!`);
    } catch (e: any) {
      Alert.alert('Conversion Error', e?.message || 'Could not parse CSV content.');
    }
  };

  const getOutputName = () =>
    selectedFile ? `${selectedFile.name.replace(/\.[^/.]+$/, '')}.xlsx` : 'spreadsheet.xlsx';

  const handleDownload = async () => {
    if (!xlsxOutput) return;
    await downloadFileToDevice(xlsxOutput.uri, getOutputName(), 'document');
  };

  const handleShare = async () => {
    if (!xlsxOutput) return;
    await shareFile(xlsxOutput.uri, getOutputName(), 'Share Excel File');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="CSV to XLSX Converter"
        subtitle="Turn CSV text or files into real Excel workbooks"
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
          onPress={handlePickCsv}
          activeOpacity={0.8}
        >
          <Icon name="grid" size={32} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedFile ? `CSV File: ${selectedFile.name}` : 'Pick CSV File from Storage'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedFile ? `Size: ${formatBytes(selectedFile.size)}` : 'Tap to select a .csv file to convert to Excel'}
          </Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>CSV Raw Content Input:</Text>
          <TouchableOpacity
            onPress={() => {
              setSelectedFile(null);
              setCsvText(SAMPLE_CSV);
              setXlsxOutput(null);
            }}
          >
            <Text style={[styles.loadSampleText, { color: theme.accent }]}>Load Sample CSV</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.inputBg, color: theme.textPrimary, borderColor: theme.border },
          ]}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
          value={csvText}
          onChangeText={(text) => {
            setCsvText(text);
            setXlsxOutput(null);
            setStatusMsg('');
          }}
          placeholder="Paste or type CSV lines here..."
          placeholderTextColor={theme.textMuted}
        />

        <TouchableOpacity
          style={[styles.parseBtn, { backgroundColor: theme.accent }]}
          onPress={parseCsvToWorkbook}
        >
          <Text style={styles.parseBtnText}>Convert & Build XLSX Workbook</Text>
        </TouchableOpacity>

        {xlsxOutput && (
          <View style={styles.dualActionRow}>
            <TouchableOpacity
              style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
              onPress={handleDownload}
            >
              <Icon name="download" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Download XLSX</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
              onPress={handleShare}
            >
              <Icon name="share" size={18} color="#FFFFFF" />
              <Text style={styles.dualBtnText}>Share Excel</Text>
            </TouchableOpacity>
          </View>
        )}

        {statusMsg !== '' && (
          <View style={[styles.statusBox, { backgroundColor: theme.accentLight, borderColor: theme.accent }]}>
            <Text style={[styles.statusText, { color: theme.accent }]}>✓ {statusMsg}</Text>
          </View>
        )}

        {stats && (
          <View style={[styles.statsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.statTitle, { color: theme.textPrimary }]}>
              Workbook Summary:{' '}
              <Text style={{ color: theme.accent }}>
                {stats.rows} Rows × {stats.cols} Cols · {stats.cells} Cells
              </Text>
            </Text>
          </View>
        )}

        {previewRows.length > 0 && (
          <View style={styles.previewSection}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Generated Excel Table Preview:
            </Text>
            <ScrollView
              horizontal
              style={[styles.tableContainer, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View>
                {previewRows.map((row, rIdx) => (
                  <View
                    key={rIdx}
                    style={[
                      styles.tableRow,
                      rIdx === 0
                        ? { backgroundColor: theme.accentLight }
                        : { borderTopWidth: 1, borderTopColor: theme.border },
                    ]}
                  >
                    {Array.isArray(row) &&
                      row.map((cell, cIdx) => (
                        <Text
                          key={cIdx}
                          numberOfLines={1}
                          style={[
                            styles.tableCell,
                            rIdx === 0
                              ? { fontWeight: '700', color: theme.accent }
                              : { color: theme.textPrimary },
                          ]}
                        >
                          {cell !== undefined && cell !== null ? String(cell) : ''}
                        </Text>
                      ))}
                  </View>
                ))}
              </View>
            </ScrollView>
            {stats && previewRows.length < stats.rows && (
              <TouchableOpacity
                style={[styles.loadMoreBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => {
                  setIsLoadingMoreRows(true);
                  setTimeout(() => {
                    setPreviewRows(allRowsRef.current.slice(0, previewRows.length + ROW_BATCH));
                    setIsLoadingMoreRows(false);
                  }, 120);
                }}
                disabled={isLoadingMoreRows}
              >
                {isLoadingMoreRows ? (
                  <ActivityIndicator size="small" color={theme.accent} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: theme.accent }]}>
                    Load Next {Math.min(ROW_BATCH, stats.rows - previewRows.length)} Rows ({stats.rows - previewRows.length} remaining)
                  </Text>
                )}
              </TouchableOpacity>
            )}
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
  uploadTitle: { fontSize: 15, fontWeight: '700', marginTop: 6 },
  uploadSubtitle: { fontSize: 12, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  loadSampleText: { fontSize: 12, fontWeight: '600' },
  textArea: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 13, fontFamily: 'Courier', minHeight: 140, marginBottom: 12 },
  parseBtn: { paddingVertical: 13, borderRadius: 10, alignItems: 'center', marginBottom: 14 },
  parseBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
  statusBox: { padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 14 },
  statusText: { fontSize: 13, fontWeight: '600' },
  statsCard: { padding: 14, borderRadius: 10, borderWidth: 1, marginBottom: 14 },
  statTitle: { fontSize: 14, fontWeight: '700' },
  previewSection: { marginTop: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  tableContainer: { borderRadius: 12, borderWidth: 1, maxHeight: 240 },
  loadMoreBtn: { marginTop: 8, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  loadMoreText: { fontSize: 12.5, fontWeight: '700' },
  tableRow: { flexDirection: 'row' },
  tableCell: { width: 115, padding: 10, fontSize: 12, borderRightWidth: 1, borderRightColor: 'rgba(128,128,128,0.12)' },
});
