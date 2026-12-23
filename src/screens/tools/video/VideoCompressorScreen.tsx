import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const VideoCompressorScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="Video Compressor & Resizer"
    subtitle="Shrink MP4/WebM videos locally in-device"
    url="https://tools.wskcommerce.com/tools/video-compressor"
    loadingMessage="Loading ToolsPact Video Compressor..."
    navigation={navigation}
  />
);
