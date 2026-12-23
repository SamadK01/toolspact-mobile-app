import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const PdfCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="PDF Compressor"
    subtitle="Reduce PDF file size with client-side recompression"
    url="https://tools.wskcommerce.com/tools/pdf-compressor"
    loadingMessage="Loading ToolsPact PDF compression engine..."
    navigation={navigation}
  />
);
