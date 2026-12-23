import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const PdfToWordScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="PDF to Word Converter"
    subtitle="Extract PDF layouts into editable DOCX documents"
    url="https://tools.wskcommerce.com/tools/pdf-to-word"
    loadingMessage="Loading ToolsPact PDF to Word engine..."
    navigation={navigation}
  />
);
