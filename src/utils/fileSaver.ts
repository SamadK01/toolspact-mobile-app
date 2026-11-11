import { Alert, NativeModules, Platform, PermissionsAndroid } from 'react-native';
import Share from 'react-native-share';

export type FileCategory = 'image' | 'video' | 'document';

const { MediaStoreSaver } = NativeModules as {
  MediaStoreSaver?: { save: (source: string, fileName: string, mimeType: string, category: FileCategory) => Promise<string> };
};

// Safe CameraRoll loading to prevent runtime null module crashes
let CameraRoll: any = null;
try {
  CameraRoll = require('@react-native-camera-roll/camera-roll').CameraRoll;
} catch (e) {
  console.warn('CameraRoll module missing:', e);
}

async function requestAndroidPermissions(category: FileCategory): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    if (Platform.Version >= 33) {
      if (category === 'image') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else if (category === 'video') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    } else {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Storage Permission Required',
          message: 'ToolsPact needs permission to save files directly to your device storage.',
          buttonPositive: 'Grant Permission',
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
  } catch (err) {
    console.warn('Permission request error:', err);
    return true;
  }
}

/**
 * Format string content or URI into a valid data URI or file URI if needed.
 */
function prepareFileUrl(fileUri: string, fileName: string): string {
  if (!fileUri) return '';

  if (
    fileUri.startsWith('file://') ||
    fileUri.startsWith('content://') ||
    fileUri.startsWith('data:') ||
    fileUri.startsWith('http://') ||
    fileUri.startsWith('https://')
  ) {
    return fileUri;
  }

  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  if (fileUri.startsWith('<svg') || ext === 'svg') {
    return `data:image/svg+xml;utf8,${encodeURIComponent(fileUri)}`;
  }

  const isBase64 = !fileUri.includes('<') && !fileUri.includes('\n') && fileUri.length > 100 && !fileUri.includes(' ');
  if (isBase64) {
    const mimeType =
      ext === 'pdf'
        ? 'application/pdf'
        : ext === 'png'
        ? 'image/png'
        : ext === 'jpg' || ext === 'jpeg'
        ? 'image/jpeg'
        : ext === 'json'
        ? 'application/json'
        : 'application/octet-stream';
    return `data:${mimeType};base64,${fileUri}`;
  }

  return `data:text/plain;charset=utf-8,${encodeURIComponent(fileUri)}`;
}

function mimeTypeFor(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const types: Record<string, string> = {
    csv: 'text/csv', gif: 'image/gif', ico: 'image/x-icon', jpeg: 'image/jpeg', jpg: 'image/jpeg',
    json: 'application/json', pdf: 'application/pdf', png: 'image/png', svg: 'image/svg+xml',
    txt: 'text/plain', webp: 'image/webp', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  };
  return types[ext || ''] || 'application/octet-stream';
}

/**
 * Fallback saving dialog via native share sheet ("Choose where to save your file").
 */
async function fallbackSaveViaShare(url: string, fileName: string): Promise<boolean> {
  try {
    const shareOptions = {
      title: 'Choose where to save your file',
      message: 'Choose where to save your file',
      filename: fileName,
      url,
      saveToFiles: true,
      failOnCancel: false,
    };

    await Share.open(shareOptions);
    return true;
  } catch (shareErr: any) {
    if (
      shareErr?.message?.includes('CANCELLED') ||
      shareErr?.message?.includes('User did not share') ||
      shareErr?.code === 'ECANCELLED'
    ) {
      return false;
    }
    console.warn('fallbackSaveViaShare error:', shareErr);
    return false;
  }
}

/**
 * DIRECT DOWNLOAD & SAVE helper (Never crashes, zero RNFS dependency).
 */
export async function downloadFileToDevice(
  fileUri: string,
  fileName: string = 'file',
  customCategory?: FileCategory | string
): Promise<boolean> {
  if (!fileUri) {
    Alert.alert('Download Error', 'No file available to download.');
    return false;
  }

  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'ico'].includes(ext);
  const isVideo = ['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext);
  const category: FileCategory =
    customCategory === 'image' || customCategory === 'video' || customCategory === 'document'
      ? customCategory
      : isImage
      ? 'image'
      : isVideo
      ? 'video'
      : 'document';

  const preparedUrl = prepareFileUrl(fileUri, fileName);

  try {
    if (Platform.OS === 'android' && Platform.Version >= 29 && MediaStoreSaver?.save) {
      const savedUri = await MediaStoreSaver.save(preparedUrl, fileName, mimeTypeFor(fileName), category);
      const location = category === 'document' ? 'Downloads/ToolsPact' : 'your Gallery in the ToolsPact album';
      Alert.alert('Download Complete', `Saved to ${location}.`);
      return Boolean(savedUri);
    }

    // Media saving via CameraRoll if available
    if ((category === 'image' || category === 'video') && CameraRoll?.save) {
      try {
        const hasPerm = await requestAndroidPermissions(category);
        if (hasPerm) {
          await CameraRoll.save(preparedUrl, {
            type: category === 'video' ? 'video' : 'photo',
            album: 'ToolsPact',
          });
          Alert.alert('Download Complete', 'Saved to Gallery!');
          return true;
        }
      } catch (camErr: any) {
        console.warn('CameraRoll save note, launching save dialog fallback:', camErr?.message || camErr);
      }
    }

    // Fallback save dialog for documents or if direct gallery save fails
    return await fallbackSaveViaShare(preparedUrl, fileName);
  } catch (error: any) {
    console.warn('downloadFileToDevice exception, using save fallback:', error?.message || error);
    return await fallbackSaveViaShare(preparedUrl, fileName);
  }
}

export const saveFileToDevice = downloadFileToDevice;

/**
 * SHARE ACTION (Opens native Android / iOS share sheet).
 */
export async function shareFile(
  fileUri: string,
  fileName: string = 'file',
  title: string = 'Share File'
): Promise<boolean> {
  if (!fileUri) {
    Alert.alert('Error', 'No file available to share.');
    return false;
  }

  try {
    const preparedUrl = prepareFileUrl(fileUri, fileName);
    const shareOptions = {
      title,
      filename: fileName,
      url: preparedUrl,
      failOnCancel: false,
    };

    await Share.open(shareOptions);
    return true;
  } catch (error: any) {
    if (
      error?.message?.includes('CANCELLED') ||
      error?.message?.includes('User did not share') ||
      error?.code === 'ECANCELLED'
    ) {
      return false;
    }
    console.warn('Share file error:', error);
    return false;
  }
}


