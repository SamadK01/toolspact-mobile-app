import { NativeModules } from 'react-native';

export interface VideoInfo {
  durationMs: number;
  width: number;
  height: number;
  rotation: number;
  size: number;
  bitrate: number;
}

export interface ProcessedVideoResult {
  uri: string;
  size: number;
  originalSize: number;
  width: number;
  height: number;
  durationMs: number;
}

interface VideoProcessorNative {
  getVideoInfo(sourceUri: string): Promise<VideoInfo>;
  compressVideo(sourceUri: string, resolution: string, quality: string): Promise<ProcessedVideoResult>;
  editVideo(sourceUri: string, aspectRatio: string, startMs: number, endMs: number): Promise<ProcessedVideoResult>;
  mergeVideos(sourceUris: string[]): Promise<ProcessedVideoResult>;
}

const NativeVideoProcessor = NativeModules.VideoProcessor as VideoProcessorNative | undefined;

export function isVideoProcessorAvailable(): boolean {
  return Boolean(NativeVideoProcessor);
}

export async function getVideoInfoNative(sourceUri: string): Promise<VideoInfo> {
  if (!NativeVideoProcessor) {
    throw new Error('Native VideoProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeVideoProcessor.getVideoInfo(sourceUri);
}

export async function compressVideoNative(
  sourceUri: string,
  resolution: '480p' | '720p' | '1080p',
  quality: 'low' | 'medium' | 'high'
): Promise<ProcessedVideoResult> {
  if (!NativeVideoProcessor) {
    throw new Error('Native VideoProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeVideoProcessor.compressVideo(sourceUri, resolution, quality);
}

export async function editVideoNative(
  sourceUri: string,
  aspectRatio: '9:16' | '1:1' | '16:9' | '4:3' | 'original',
  startMs: number,
  endMs: number
): Promise<ProcessedVideoResult> {
  if (!NativeVideoProcessor) {
    throw new Error('Native VideoProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeVideoProcessor.editVideo(sourceUri, aspectRatio, startMs, endMs);
}

export async function mergeVideosNative(sourceUris: string[]): Promise<ProcessedVideoResult> {
  if (!NativeVideoProcessor) {
    throw new Error('Native VideoProcessor module is unavailable. Please rebuild the app.');
  }
  return NativeVideoProcessor.mergeVideos(sourceUris);
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
