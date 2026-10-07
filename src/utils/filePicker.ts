import { launchImageLibrary, ImagePickerResponse, Asset } from 'react-native-image-picker';
import { pick, types, isErrorWithCode, errorCodes, DocumentPickerResponse } from '@react-native-documents/picker';
import { Alert } from 'react-native';

export interface PickedFile {
  name: string;
  size: number;
  uri: string;
  type?: string;
  width?: number;
  height?: number;
}

export async function pickImage(): Promise<PickedFile | null> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
      includeBase64: false,
      selectionLimit: 1,
    });

    if (result.didCancel) {
      console.log('User cancelled image picker');
      return null;
    }

    if (result.errorMessage) {
      console.error('ImagePicker Error Message:', result.errorMessage);
      Alert.alert('Image Picker Error', result.errorMessage);
      return null;
    }

    if (!result.assets || result.assets.length === 0) {
      return null;
    }

    const asset: Asset = result.assets[0];
    return {
      name: asset.fileName || 'selected_image.jpg',
      size: asset.fileSize || 1024 * 500,
      uri: asset.uri || '',
      type: asset.type || 'image/jpeg',
      width: asset.width,
      height: asset.height,
    };
  } catch (e: any) {
    console.error('pickImage Exception:', e);
    Alert.alert('Image Picker Error', e?.message || String(e));
    return null;
  }
}

export async function pickVideo(): Promise<PickedFile | null> {
  try {
    const result: ImagePickerResponse = await launchImageLibrary({
      mediaType: 'video',
      selectionLimit: 1,
    });

    if (result.didCancel) {
      console.log('User cancelled video picker');
      return null;
    }

    if (result.errorMessage) {
      console.error('VideoPicker Error Message:', result.errorMessage);
      Alert.alert('Video Picker Error', result.errorMessage);
      return null;
    }

    if (!result.assets || result.assets.length === 0) {
      return null;
    }

    const asset: Asset = result.assets[0];
    return {
      name: asset.fileName || 'selected_video.mp4',
      size: asset.fileSize || 1024 * 1024 * 15,
      uri: asset.uri || '',
      type: asset.type || 'video/mp4',
    };
  } catch (e: any) {
    console.error('pickVideo Exception:', e);
    Alert.alert('Video Picker Error', e?.message || String(e));
    return null;
  }
}

export async function pickDocument(
  preset: 'pdf' | 'spreadsheet' | 'docx' | 'all' = 'all'
): Promise<PickedFile | null> {
  try {
    let pickerType: any = types.allFiles;
    if (preset === 'pdf') {
      pickerType = [types.pdf];
    } else if (preset === 'spreadsheet') {
      pickerType = [types.xls, types.xlsx, types.csv, types.plainText];
    } else if (preset === 'docx') {
      pickerType = [types.docx, types.doc, types.plainText];
    }

    const res: DocumentPickerResponse[] = await pick({
      type: pickerType,
      copyTo: 'cachesDirectory',
    });

    if (!res || res.length === 0) return null;

    const file = res[0];
    return {
      name: file.name || 'selected_document',
      size: file.size || 1024 * 100,
      uri: file.uri,
      type: file.type || undefined,
    };
  } catch (e: any) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
      console.log('User cancelled document picker');
      return null;
    }
    console.error('pickDocument Exception:', e);
    Alert.alert('Document Picker Error', e?.message || String(e));
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
