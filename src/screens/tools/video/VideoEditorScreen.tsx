import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const VideoEditorScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="Video Editor (Crop, Trim & Merge)"
    subtitle="Crop, trim timestamps & merge video clips"
    url="https://tools.wskcommerce.com/tools/video-crop"
    loadingMessage="Loading ToolsPact Video Editor..."
    navigation={navigation}
  />
);
