import React from 'react';
import { WebToolView } from '../../../components/common/WebToolView';

export const BgRemoverScreen: React.FC<{ navigation: any }> = ({ navigation }) => (
  <WebToolView
    title="AI Background Remover"
    subtitle="Professional cutouts powered by ToolsPact AI"
    url="https://tools.wskcommerce.com/tools/bg-remover"
    loadingMessage="The AI model loads on first use and stays cached locally on your device."
    navigation={navigation}
  />
);
