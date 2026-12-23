import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
  Asset,
} from 'react-native-image-picker';
import {
  pick,
  keepLocalCopy,
  types,
  isErrorWithCode,
  errorCodes,
  DocumentPickerResponse,
} from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import { Alert, PermissionsAndroid, Platform } from 'react-native';

export interface PickedFile {
  name: string;
  size: number;
  uri: string;
  type?: string;
  width?: number;
  height?: number;
}

function assetToPickedFile(asset: Asset, fallbackName: string, fallbackType: string): PickedFile {
  return {
    name: asset.fileName || fallbackName,
    size: asset.fileSize || 0,
    uri: asset.uri || '',
    type: asset.type || fallbackType,
    width: asset.width,
    height: asset.height,
  };
}

export async function pickImage(): Promise<PickedFile | null> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
      includeBase64: false,
      selectionLimit: 1,
    });

    if (result.didCancel) return null;
    if (result.errorMessage) {
      Alert.alert('Image Picker Error', result.errorMessage);
      return null;
    }
    if (!result.assets || result.assets.length === 0) return null;

    return assetToPickedFile(result.assets[0], 'selected_image.jpg', 'image/jpeg');
  } catch (e: any) {
    Alert.alert('Image Picker Error', e?.message || String(e));
    return null;
  }
}

export async function pickMultipleImages(limit: number = 10): Promise<PickedFile[]> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
      includeBase64: false,
      selectionLimit: limit,
    });

    if (result.didCancel || !result.assets?.length) return [];
    if (result.errorMessage) {
      Alert.alert('Image Picker Error', result.errorMessage);
      return [];
    }

    return result.assets.map((asset, i) =>
      assetToPickedFile(asset, `image_${i + 1}.jpg`, 'image/jpeg')
    );
  } catch (e: any) {
    Alert.alert('Image Picker Error', e?.message || String(e));
    return [];
  }
}

export async function capturePhoto(): Promise<PickedFile | null> {
  try {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, {
        title: 'Camera Permission',
        message: 'ToolsPact needs camera access to scan documents.',
        buttonPositive: 'Allow',
        buttonNegative: 'Cancel',
      });
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert('Permission Denied', 'Camera permission is required to capture a document photo.');
        return null;
      }
    }

    const result: ImagePickerResponse = await launchCamera({
      mediaType: 'photo',
      quality: 1,
      includeBase64: false,
      saveToPhotos: false,
    });

    if (result.didCancel) return null;
    if (result.errorMessage) {
      Alert.alert('Camera Error', result.errorMessage);
      return null;
    }
    if (!result.assets || result.assets.length === 0) return null;

    return assetToPickedFile(result.assets[0], `scan_${Date.now()}.jpg`, 'image/jpeg');
  } catch (e: any) {
    Alert.alert('Camera Error', e?.message || String(e));
    return null;
  }
}

export async function pickVideo(): Promise<PickedFile | null> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'video',
      selectionLimit: 1,
    });

    if (result.didCancel) return null;
    if (result.errorMessage) {
      Alert.alert('Video Picker Error', result.errorMessage);
      return null;
    }
    if (!result.assets || result.assets.length === 0) return null;

    return assetToPickedFile(result.assets[0], 'selected_video.mp4', 'video/mp4');
  } catch (e: any) {
    Alert.alert('Video Picker Error', e?.message || String(e));
    return null;
  }
}

export async function pickMultipleVideos(limit: number = 6): Promise<PickedFile[]> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'video',
      selectionLimit: limit,
    });

    if (result.didCancel || !result.assets?.length) return [];
    if (result.errorMessage) {
      Alert.alert('Video Picker Error', result.errorMessage);
      return [];
    }

    return result.assets.map((asset, i) =>
      assetToPickedFile(asset, `clip_${i + 1}.mp4`, 'video/mp4')
    );
  } catch (e: any) {
    Alert.alert('Video Picker Error', e?.message || String(e));
    return [];
  }
}

function getPickerTypes(preset: 'pdf' | 'spreadsheet' | 'docx' | 'svg' | 'resume' | 'all') {
  switch (preset) {
    case 'pdf':
      return [types.pdf];
    case 'spreadsheet':
      return [types.xls, types.xlsx, types.csv, types.plainText, 'text/comma-separated-values'];
    case 'docx':
      return [types.docx, types.doc, types.plainText];
    case 'resume':
      return [types.pdf, types.docx, types.doc, types.plainText];
    case 'svg':
      return ['image/svg+xml', types.plainText, types.allFiles];
    default:
      return [types.allFiles];
  }
}

async function resolveLocalUri(file: DocumentPickerResponse): Promise<string> {
  const safeName = (file.name || `doc_${Date.now()}`).replace(/[^a-zA-Z0-9._-]/g, '_');
  try {
    const [copied] = await keepLocalCopy({
      files: [{ uri: file.uri, fileName: safeName }],
      destination: 'cachesDirectory',
    });
    if (copied && copied.status === 'success' && copied.localUri) {
      return copied.localUri;
    }
  } catch (err) {
    console.warn('keepLocalCopy fallback:', err);
  }
  return file.uri;
}

export async function pickDocument(
  preset: 'pdf' | 'spreadsheet' | 'docx' | 'svg' | 'resume' | 'all' = 'all'
): Promise<PickedFile | null> {
  try {
    const res = await pick({
      type: getPickerTypes(preset),
    });

    if (!res || res.length === 0) return null;

    const file = res[0];
    const localUri = await resolveLocalUri(file);

    return {
      name: file.name || 'selected_document',
      size: file.size || 0,
      uri: localUri,
      type: file.type || undefined,
    };
  } catch (e: any) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
      return null;
    }
    Alert.alert('Document Picker Error', e?.message || String(e));
    return null;
  }
}

export async function pickMultipleDocuments(
  preset: 'pdf' | 'spreadsheet' | 'docx' | 'all' = 'pdf'
): Promise<PickedFile[]> {
  try {
    const res = await pick({
      type: getPickerTypes(preset),
      allowMultiSelection: true,
    });

    if (!res || res.length === 0) return [];

    const results: PickedFile[] = [];
    for (const file of res) {
      const localUri = await resolveLocalUri(file);
      results.push({
        name: file.name || 'selected_document',
        size: file.size || 0,
        uri: localUri,
        type: file.type || undefined,
      });
    }
    return results;
  } catch (e: any) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
      return [];
    }
    Alert.alert('Document Picker Error', e?.message || String(e));
    return [];
  }
}

function normalizeFsPath(uri: string): string {
  if (uri.startsWith('file://')) {
    return decodeURIComponent(uri.replace(/^file:\/\//, ''));
  }
  return uri;
}

export async function readFileAsBase64(uri: string): Promise<string> {
  return RNFS.readFile(normalizeFsPath(uri), 'base64');
}

export async function readFileAsText(uri: string): Promise<string> {
  return RNFS.readFile(normalizeFsPath(uri), 'utf8');
}

export async function writeBase64ToCache(base64: string, fileName: string): Promise<{ uri: string; size: number }> {
  const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const path = `${RNFS.CachesDirectoryPath}/${safeName}`;
  await RNFS.writeFile(path, base64, 'base64');
  const stat = await RNFS.stat(path);
  return { uri: `file://${path}`, size: Number(stat.size) || Math.floor((base64.length * 3) / 4) };
}

export async function writeTextToCache(text: string, fileName: string): Promise<{ uri: string; size: number }> {
  const safeName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const path = `${RNFS.CachesDirectoryPath}/${safeName}`;
  await RNFS.writeFile(path, text, 'utf8');
  const stat = await RNFS.stat(path);
  return { uri: `file://${path}`, size: Number(stat.size) || text.length };
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
