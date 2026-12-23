import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const GifStudioScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="Universal GIF Studio"
    subtitle="Extract frames, create GIFs & compress animations"
    url="https://tools.wskcommerce.com/tools/gif-studio"
    loadingMessage="Loading ToolsPact GIF Studio..."
    navigation={navigation}
  />
);
