import { Alert, NativeModules, Platform, PermissionsAndroid } from 'react-native';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import { showAppToast } from '../components/common/ToastOverlay';

export type FileCategory = 'image' | 'video' | 'document';

const { MediaStoreSaver } = NativeModules as {
  MediaStoreSaver?: {
    save: (source: string, fileName: string, mimeType: string, category: FileCategory) => Promise<string>;
  };
};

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
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES);
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else if (category === 'video') {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO);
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

export function mimeTypeFor(fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  const types: Record<string, string> = {
    avif: 'image/avif',
    csv: 'text/csv',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    gif: 'image/gif',
    html: 'text/html',
    ico: 'image/x-icon',
    jpeg: 'image/jpeg',
    jpg: 'image/jpeg',
    json: 'application/json',
    md: 'text/markdown',
    mov: 'video/quicktime',
    mp4: 'video/mp4',
    pdf: 'application/pdf',
    png: 'image/png',
    svg: 'image/svg+xml',
    txt: 'text/plain',
    webm: 'video/webm',
    webp: 'image/webp',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xml: 'application/xml',
    zip: 'application/zip',
  };
  return types[ext] || 'application/octet-stream';
}

function detectCategory(fileName: string, customCategory?: FileCategory | string): FileCategory {
  if (customCategory === 'image' || customCategory === 'video' || customCategory === 'document') {
    return customCategory;
  }
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  // Note: .ico and .svg are saved to Downloads because Android MediaStore.Images rejects them
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'].includes(ext)) {
    return 'image';
  }
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) {
    return 'video';
  }
  return 'document';
}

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
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fileUri)}`;
  }

  const isBinaryExt = ['pdf', 'xlsx', 'docx', 'doc', 'zip', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'ico'].includes(ext);
  const looksBase64 = !fileUri.includes('<') && !fileUri.includes('\n') && !fileUri.includes(' ') && /^[A-Za-z0-9+/=]+$/.test(fileUri);
  if (isBinaryExt && looksBase64) {
    return `data:${mimeTypeFor(fileName)};base64,${fileUri}`;
  }

  return `data:${mimeTypeFor(fileName)};charset=utf-8,${encodeURIComponent(fileUri)}`;
}

/**
 * Ensures we have a real local file:// URI for native Share sheets on Android/iOS.
 */
async function materializeForShare(preparedUrl: string, fileName: string): Promise<string> {
  if (preparedUrl.startsWith('file://') || preparedUrl.startsWith('content://')) {
    return preparedUrl;
  }
  if (preparedUrl.startsWith('data:')) {
    try {
      const comma = preparedUrl.indexOf(',');
      if (comma !== -1) {
        const header = preparedUrl.slice(0, comma);
        const body = preparedUrl.slice(comma + 1);
        const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
        const outPath = `${RNFS.CachesDirectoryPath}/${Date.now()}_${safeName}`;
        if (header.includes(';base64')) {
          await RNFS.writeFile(outPath, body, 'base64');
        } else {
          await RNFS.writeFile(outPath, decodeURIComponent(body), 'utf8');
        }
        return `file://${outPath}`;
      }
    } catch (err) {
      console.warn('materializeForShare fallback:', err);
    }
  }
  return preparedUrl;
}

async function fallbackSaveViaShare(url: string, fileName: string): Promise<boolean> {
  try {
    const shareUrl = await materializeForShare(url, fileName);
    await Share.open({
      title: 'Choose where to save your file',
      filename: fileName,
      url: shareUrl,
      type: mimeTypeFor(fileName),
      saveToFiles: true,
      failOnCancel: false,
    });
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

export async function downloadFileToDevice(
  fileUri: string,
  fileName: string = 'file',
  customCategory?: FileCategory | string
): Promise<boolean> {
  if (!fileUri) {
    showAppToast({ title: 'Nothing to Download', message: 'Generate or pick a file first.', type: 'error' });
    return false;
  }

  const category = detectCategory(fileName, customCategory);
  const preparedUrl = prepareFileUrl(fileUri, fileName);

  try {
    if (Platform.OS === 'android' && Platform.Version >= 29 && MediaStoreSaver?.save) {
      const savedUri = await MediaStoreSaver.save(preparedUrl, fileName, mimeTypeFor(fileName), category);
      const location =
        category === 'document'
          ? `Downloads/ToolsPact/${fileName}`
          : `Gallery (ToolsPact) · ${fileName}`;
      showAppToast({
        title: 'Saved to Device',
        message: location,
        type: 'success',
        actionLabel: 'Share',
        onAction: () => {
          shareFile(preparedUrl, fileName, `Share ${fileName}`).catch(() => undefined);
        },
      });
      return Boolean(savedUri);
    }

    if ((category === 'image' || category === 'video') && CameraRoll?.save) {
      try {
        const hasPerm = await requestAndroidPermissions(category);
        if (hasPerm) {
          const fileUrl = await materializeForShare(preparedUrl, fileName);
          await CameraRoll.save(fileUrl, {
            type: category === 'video' ? 'video' : 'photo',
            album: 'ToolsPact',
          });
          showAppToast({
            title: 'Saved to Gallery',
            message: fileName,
            type: 'success',
            actionLabel: 'Share',
            onAction: () => {
              shareFile(fileUrl, fileName, `Share ${fileName}`).catch(() => undefined);
            },
          });
          return true;
        }
      } catch (camErr: any) {
        console.warn('CameraRoll save note, launching save dialog fallback:', camErr?.message || camErr);
      }
    }

    return await fallbackSaveViaShare(preparedUrl, fileName);
  } catch (error: any) {
    console.warn('downloadFileToDevice exception, using save fallback:', error?.message || error);
    return await fallbackSaveViaShare(preparedUrl, fileName);
  }
}

export const saveFileToDevice = downloadFileToDevice;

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
    const shareUrl = await materializeForShare(preparedUrl, fileName);
    await Share.open({
      title,
      filename: fileName,
      url: shareUrl,
      type: mimeTypeFor(fileName),
      failOnCancel: false,
    });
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
