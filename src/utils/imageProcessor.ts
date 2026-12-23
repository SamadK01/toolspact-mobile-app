import { NativeModules } from 'react-native';

export interface ProcessedImageResult {
  uri: string;
  size: number;
  originalSize?: number;
  width: number;
  height: number;
  originalWidth?: number;
  originalHeight?: number;
}

export interface ExtractedColor {
  hex: string;
  rgb: string;
  hsl: string;
  percentage: number;
  contrast?: string;
}

export interface GeneratedIcoResult {
  uri: string;
  size: number;
  count: number;
}

export type CropAspectRatio = '1:1' | '4:3' | '3:4' | '16:9' | '9:16' | 'free';
export type CropPosition = 'center' | 'start' | 'end';

interface ImageProcessorNative {
  compressImage(
    sourceUri: string,
    quality: number,
    format: string,
    maxDimension: number
  ): Promise<ProcessedImageResult>;
  cropAndRotateImage(
    sourceUri: string,
    aspectRatio: string,
    rotationDegrees: number,
    flipHorizontal: boolean,
    flipVertical: boolean,
    cropPosition: string
  ): Promise<ProcessedImageResult>;
  enhanceImage(
    sourceUri: string,
    mode: string,
    sharpenAmount: number,
    upscale2x: boolean
  ): Promise<ProcessedImageResult>;
  extractColors(sourceUri: string, count: number): Promise<ExtractedColor[]>;
  generateFaviconIco(sourceUri: string, sizes: number[]): Promise<GeneratedIcoResult>;
}

const NativeImageProcessor = NativeModules.ImageProcessor as ImageProcessorNative | undefined;

export function isImageProcessorAvailable(): boolean {
  return Boolean(NativeImageProcessor);
}

export async function compressImageNative(
  sourceUri: string,
  quality: number,
  format: 'JPEG' | 'PNG' | 'WEBP',
  maxDimension: number = 4096
): Promise<ProcessedImageResult> {
  if (!NativeImageProcessor) {
    throw new Error('Native ImageProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeImageProcessor.compressImage(sourceUri, quality, format, maxDimension);
}

export async function cropAndRotateImageNative(
  sourceUri: string,
  aspectRatio: CropAspectRatio,
  rotationDegrees: number,
  flipHorizontal: boolean = false,
  flipVertical: boolean = false,
  cropPosition: CropPosition = 'center'
): Promise<ProcessedImageResult> {
  if (!NativeImageProcessor) {
    throw new Error('Native ImageProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeImageProcessor.cropAndRotateImage(
    sourceUri,
    aspectRatio,
    rotationDegrees,
    flipHorizontal,
    flipVertical,
    cropPosition
  );
}

export async function enhanceImageNative(
  sourceUri: string,
  mode: 'enhance' | 'bw' | 'grayscale' | 'vibrant' | 'none',
  sharpenAmount: number = 0.45,
  upscale2x: boolean = false
): Promise<ProcessedImageResult> {
  if (!NativeImageProcessor) {
    throw new Error('Native ImageProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeImageProcessor.enhanceImage(sourceUri, mode, sharpenAmount, upscale2x);
}

export async function extractColorsNative(
  sourceUri: string,
  count: number = 6
): Promise<ExtractedColor[]> {
  if (!NativeImageProcessor) {
    throw new Error('Native ImageProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeImageProcessor.extractColors(sourceUri, count);
}

export async function generateFaviconIcoNative(
  sourceUri: string,
  sizes: number[]
): Promise<GeneratedIcoResult> {
  if (!NativeImageProcessor) {
    throw new Error('Native ImageProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeImageProcessor.generateFaviconIco(sourceUri, sizes);
}
