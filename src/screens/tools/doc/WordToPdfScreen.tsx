import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const WordToPdfScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="Word to PDF Converter"
    subtitle="Convert DOCX documents into clean PDFs"
    url="https://tools.wskcommerce.com/tools/word-to-pdf"
    loadingMessage="Loading ToolsPact Word to PDF engine..."
    navigation={navigation}
  />
);
