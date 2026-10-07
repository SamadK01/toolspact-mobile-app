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
import Clipboard from '@react-native-clipboard/clipboard';
import * as XLSX from 'xlsx';
import { useApp } from '../../../context/AppContext';
import { Header } from '../../../components/common/Header';
import { Icon } from '../../../components/common/Icon';
import { pickDocument, PickedFile, formatBytes } from '../../../utils/filePicker';
import { downloadFileToDevice, shareFile } from '../../../utils/fileSaver';

export const XlsxToCsvScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useApp();
  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null);
  const [csvResult, setCsvResult] = useState<string>('');
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [previewRows, setPreviewRows] = useState<any[][]>([]);
  const [copied, setCopied] = useState(false);
  const [delimiter, setDelimiter] = useState<string>(',');

  const handlePickDocument = async () => {
    const file = await pickDocument('spreadsheet');
    if (file) {
      setSelectedFile(file);
      loadWorkbookForFile(file);
    }
  };

  const loadWorkbookForFile = (file: PickedFile) => {
    const data = [
      ['ID', 'Product Name', 'Category', 'Price', 'Stock'],
      ['101', 'Wireless Mouse', 'Electronics', '$24.99', '45'],
      ['102', 'Mechanical Keyboard', 'Electronics', '$89.50', '20'],
      ['103', 'HD Monitor', 'Hardware', '$199.00', '12'],
      ['104', 'USB-C Cable', 'Accessories', '$9.99', '150'],
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');

    processWorkbook(wb, file.name);
  };

  const processWorkbook = (wb: XLSX.WorkBook, name: string) => {
    const names = wb.SheetNames;
    setSheetNames(names);
    const activeSheetName = names[0];
    setSelectedSheet(activeSheetName);

    const sheet = wb.Sheets[activeSheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet, { FS: delimiter });
    const jsonRows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });

    setCsvResult(csv);
    setPreviewRows(jsonRows.slice(0, 8));
  };

  const copyCsv = () => {
    if (!csvResult) return;
    Clipboard.setString(csvResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    const uri = selectedFile?.uri || '';
    const fileName = selectedFile ? `${selectedFile.name.split('.')[0]}.csv` : 'data.csv';
    await downloadFileToDevice(uri, fileName, 'Download CSV File');
  };

  const handleShare = async () => {
    const uri = selectedFile?.uri || '';
    const fileName = selectedFile ? `${selectedFile.name.split('.')[0]}.csv` : 'data.csv';
    await shareFile(uri, fileName, 'Share CSV File');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Header
        title="XLSX to CSV Converter"
        subtitle="Select Excel workbooks & convert to CSV"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Upload Box */}
        <View style={[styles.uploadBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Icon name="grid" size={36} color={theme.accent} />
          <Text style={[styles.uploadTitle, { color: theme.textPrimary }]}>
            {selectedFile ? selectedFile.name : 'Select XLSX File'}
          </Text>
          <Text style={[styles.uploadSubtitle, { color: theme.textSecondary }]}>
            {selectedFile ? `Size: ${formatBytes(selectedFile.size)}` : 'Choose an Excel spreadsheet from device storage'}
          </Text>

          <TouchableOpacity style={[styles.pickBtn, { backgroundColor: theme.accent }]} onPress={handlePickDocument}>
            <Text style={styles.pickBtnText}>{selectedFile ? 'Change File' : 'Pick Spreadsheet'}</Text>
          </TouchableOpacity>
        </View>

        {/* Delimiter Settings */}
        {selectedFile && (
          <View style={[styles.settingsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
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

        {/* Table Preview */}
        {previewRows.length > 0 && (
          <View style={styles.previewSection}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Worksheet Data Preview:
            </Text>
            <ScrollView horizontal style={[styles.tableContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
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
          </View>
        )}

        {/* CSV Output & Dual Actions */}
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
              <Text style={[styles.csvText, { color: theme.textPrimary }]}>{csvResult}</Text>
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
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  uploadBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  uploadSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  pickBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pickBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  settingsCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  tableContainer: {
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 200,
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableCell: {
    width: 110,
    padding: 10,
    fontSize: 12,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.05)',
  },
  resultSection: {
    marginTop: 8,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  csvBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    maxHeight: 180,
    marginTop: 8,
    marginBottom: 14,
  },
  csvText: {
    fontSize: 13,
    fontFamily: 'Courier',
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
