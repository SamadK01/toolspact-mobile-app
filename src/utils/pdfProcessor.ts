import { NativeModules } from 'react-native';

export interface CompressedPdfResult {
  uri: string;
  size: number;
  originalSize: number;
  pageCount: number;
}

interface PdfProcessorNative {
  compressPdf(sourceUri: string, preset: string): Promise<CompressedPdfResult>;
}

const NativePdfProcessor = NativeModules.PdfProcessor as PdfProcessorNative | undefined;

export function isPdfProcessorAvailable(): boolean {
  return Boolean(NativePdfProcessor);
}

export async function compressPdfNative(
  sourceUri: string,
  preset: 'low' | 'medium' | 'high'
): Promise<CompressedPdfResult> {
  if (!NativePdfProcessor) {
    throw new Error('Native PdfProcessor module is unavailable. Please rebuild the app.');
  }
  return NativePdfProcessor.compressPdf(sourceUri, preset);
}
