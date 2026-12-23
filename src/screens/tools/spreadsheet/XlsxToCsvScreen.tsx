import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Clipboard from '@react-native-clipboard/clipboard';
import * as XLSX from 'xlsx';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes, readFileAsBase64 } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

const ROW_BATCH = 20;

export const XlsxToCsvScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const workbookRef = useRef<XLSX.WorkBook | null>(null);
  const allRowsRef = useRef<any[][]>([]);
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMoreRows, setIsLoadingMoreRows] = useState(false);
  const [csvResult, setCsvResult] = useState<string>('');
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [previewRows, setPreviewRows] = useState<any[][]>([]);
  const [visibleRowCount, setVisibleRowCount] = useState<number>(ROW_BATCH);
  const [totalRows, setTotalRows] = useState(0);
  const [totalCols, setTotalCols] = useState(0);
  const [copied, setCopied] = useState(false);
  const [delimiter, setDelimiter] = useState<string>(',');

  const renderSheet = (wb: XLSX.WorkBook, sheetName: string, delim: string) => {
    const sheet = wb.Sheets[sheetName];
    if (!sheet) return;
    const csv = XLSX.utils.sheet_to_csv(sheet, { FS: delim });
    const jsonRows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });
    const maxCols = jsonRows.reduce((max, r) => Math.max(max, Array.isArray(r) ? r.length : 0), 0);
    allRowsRef.current = jsonRows;
    setCsvResult(csv);
    setTotalRows(jsonRows.length);
    setTotalCols(maxCols);
    setVisibleRowCount(ROW_BATCH);
    setPreviewRows(jsonRows.slice(0, ROW_BATCH));
  };

  const handleLoadMoreRows = () => {
    if (isLoadingMoreRows || visibleRowCount >= allRowsRef.current.length) return;
    setIsLoadingMoreRows(true);
    setTimeout(() => {
      const next = Math.min(visibleRowCount + ROW_BATCH, allRowsRef.current.length);
      setVisibleRowCount(next);
      setPreviewRows(allRowsRef.current.slice(0, next));
      setIsLoadingMoreRows(false);
    }, 120);
  };

  useEffect(() => {
    if (workbookRef.current && selectedSheet) {
      renderSheet(workbookRef.current, selectedSheet, delimiter);
    }
  }, [selectedSheet, delimiter]);

  const handlePickDocument = async () => {
    const file = await pickDocument('spreadsheet');
    if (!file) return;

    setIsLoading(true);
    try {
      const b64 = await readFileAsBase64(file.uri);
      const wb = XLSX.read(b64, { type: 'base64' });
      if (!wb.SheetNames || wb.SheetNames.length === 0) {
        Alert.alert('Empty Workbook', 'No sheets were found in the selected file.');
        return;
      }
      workbookRef.current = wb;
      setSelectedFile(file);
      setSheetNames(wb.SheetNames);
      const firstSheet = wb.SheetNames[0];
      setSelectedSheet(firstSheet);
      renderSheet(wb, firstSheet, delimiter);
    } catch (e: any) {
      Alert.alert('Spreadsheet Error', e?.message || 'Could not read Excel workbook. Make sure it is a valid .xlsx, .xls, or .csv file.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyCsv = () => {
    if (!csvResult) return;
    Clipboard.setString(csvResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getOutputName = () => {
    const base = selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'data';
    const sheetSuffix = sheetNames.length > 1 && selectedSheet ? `_${selectedSheet.replace(/[^a-zA-Z0-9_-]/g, '_')}` : '';
    return `${base}${sheetSuffix}.csv`;
  };

  const handleDownload = async () => {
    if (!csvResult) return;
    await downloadFileToDevice(csvResult, getOutputName(), 'document');
  };

  const handleShare = async () => {
    if (!csvResult) return;
    await shareFile(csvResult, getOutputName(), 'Share CSV File');
  };

  return (
    <SafeAreaView edges={['bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="XLSX to CSV Converter"
        subtitle="Parse Excel workbooks, pick sheet & export CSV"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Icon name="table" size={36} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedFile ? selectedFile.name : 'Select XLSX / XLS File'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedFile
              ? `${formatBytes(selectedFile.size)} · ${sheetNames.length} sheet(s) · ${totalRows} rows × ${totalCols} cols`
              : 'Choose an Excel spreadsheet from device storage'}
          </Text>

          <TouchableOpacity
            style={[styles.pickBtn, { backgroundColor: theme.accent }]}
            onPress={handlePickDocument}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.pickBtnText}>{selectedFile ? 'Change File' : 'Pick Spreadsheet'}</Text>
            )}
          </TouchableOpacity>
        </View>

        {sheetNames.length > 0 && (
          <View style={[styles.settingsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.settingLabel, { color: theme.textSecondary }]}>Select Worksheet:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {sheetNames.map((name) => (
                <TouchableOpacity
                  key={name}
                  style={[
                    styles.chip,
                    selectedSheet === name
                      ? { backgroundColor: theme.accent }
                      : { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 },
                  ]}
                  onPress={() => setSelectedSheet(name)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedSheet === name ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                    ]}
                  >
                    {name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.settingLabel, { color: theme.textSecondary }]}>Delimiting Symbol:</Text>
            <View style={styles.chipRow}>
              {[',', ';', '\t'].map((delim) => (
                <TouchableOpacity
                  key={delim}
                  style={[
                    styles.chip,
                    delimiter === delim
                      ? { backgroundColor: theme.accent }
                      : { backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1 },
                  ]}
                  onPress={() => setDelimiter(delim)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      delimiter === delim ? { color: '#FFFFFF' } : { color: theme.textSecondary },
                    ]}
                  >
                    {delim === ',' ? 'Comma (,)' : delim === ';' ? 'Semicolon (;)' : 'Tab (\\t)'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {previewRows.length > 0 && (
          <View style={styles.previewSection}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Worksheet Preview (showing {previewRows.length} of {totalRows} rows):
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
            {previewRows.length < totalRows && (
              <TouchableOpacity
                style={[styles.loadMoreBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={handleLoadMoreRows}
                disabled={isLoadingMoreRows}
              >
                {isLoadingMoreRows ? (
                  <ActivityIndicator size="small" color={theme.accent} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: theme.accent }]}>
                    Load Next {Math.min(ROW_BATCH, totalRows - previewRows.length)} Rows ({totalRows - previewRows.length} remaining)
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}

        {csvResult !== '' && (
          <View style={styles.resultSection}>
            <View style={styles.resultHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Converted CSV Output:</Text>
              <TouchableOpacity onPress={copyCsv} style={styles.actionBtn}>
                <Icon name={copied ? 'check' : 'copy'} size={16} color={copied ? theme.success : theme.accent} />
                <Text style={[styles.actionBtnText, { color: copied ? theme.success : theme.accent }]}>
                  {copied ? 'Copied' : 'Copy'}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={[styles.csvBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.csvText, { color: theme.textPrimary }]}>
                {csvResult.slice(0, 4000)}
                {csvResult.length > 4000 ? '\n... (truncated preview — full content exported)' : ''}
              </Text>
            </ScrollView>

            <View style={styles.dualActionRow}>
              <TouchableOpacity
                style={[styles.dualBtn, styles.saveBtn, { backgroundColor: '#10B981' }]}
                onPress={handleDownload}
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Download CSV</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dualBtn, styles.shareBtn, { backgroundColor: theme.accent }]}
                onPress={handleShare}
              >
                <Icon name="share" size={18} color="#FFFFFF" />
                <Text style={styles.dualBtnText}>Share CSV</Text>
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
  uploadBox: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center', marginBottom: 16 },
  uploadTitle: { fontSize: 16, fontWeight: '700', marginTop: 10, textAlign: 'center' },
  uploadSubtitle: { fontSize: 13, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  pickBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, minWidth: 140, alignItems: 'center' },
  pickBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  settingsCard: { borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 16 },
  settingLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, marginRight: 8, marginBottom: 4 },
  chipText: { fontSize: 12, fontWeight: '600' },
  previewSection: { marginBottom: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
  tableContainer: { borderRadius: 12, borderWidth: 1, maxHeight: 240 },
  loadMoreBtn: { marginTop: 8, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  loadMoreText: { fontSize: 12.5, fontWeight: '700' },
  tableRow: { flexDirection: 'row' },
  tableCell: { width: 115, padding: 10, fontSize: 12, borderRightWidth: 1, borderRightColor: 'rgba(128,128,128,0.12)' },
  resultSection: { marginTop: 8 },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionBtn: { flexDirection: 'row', alignItems: 'center' },
  actionBtnText: { fontSize: 13, fontWeight: '600', marginLeft: 4 },
  csvBox: { borderRadius: 12, borderWidth: 1, padding: 14, maxHeight: 180, marginTop: 8, marginBottom: 14 },
  csvText: { fontSize: 12, fontFamily: 'Courier' },
  dualActionRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dualBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 13, borderRadius: 12 },
  saveBtn: { marginRight: 8 },
  shareBtn: { marginLeft: 8 },
  dualBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13, marginLeft: 6 },
});
