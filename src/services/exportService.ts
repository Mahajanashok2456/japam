import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import {
  ActiveSessionState,
  ExportArchiveData,
  Mantra,
  UserPreferences,
  UserSadhanaStats,
} from '../types';

export async function exportSadhanaArchive(
  stats: UserSadhanaStats,
  mantras: Mantra[],
  preferences: UserPreferences,
  activeSession?: ActiveSessionState
): Promise<{ success: boolean; message?: string }> {
  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const fileName = `naam-jaap-sadhana-archive-${todayStr}.json`;

    const archiveData: ExportArchiveData = {
      app: 'Naam Jaap Sadhana Companion',
      exportDate: new Date().toISOString(),
      version: '1.1.0',
      userId: preferences.userId,
      stats,
      mantras,
      preferences,
      activeSession,
    };

    const jsonString = JSON.stringify(archiveData, null, 2);

    if (Platform.OS === 'web') {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      return { success: true, message: 'Archive downloaded to device' };
    }

    const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export Naam Jaap Sadhana Archive',
        UTI: 'public.json',
      });
      return { success: true, message: 'Sadhana counts safely exported' };
    } else {
      return { success: false, message: 'Sharing is not available on this device' };
    }
  } catch (error) {
    const err = error instanceof Error ? error.message : 'Export failed';
    return { success: false, message: err };
  }
}

export async function importSadhanaArchive(): Promise<{
  success: boolean;
  cancelled?: boolean;
  data?: ExportArchiveData;
  message?: string;
}> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { success: false, cancelled: true };
    }

    const asset = result.assets[0];
    let rawContent = '';

    if (Platform.OS === 'web') {
      const response = await fetch(asset.uri);
      rawContent = await response.text();
    } else {
      rawContent = await FileSystem.readAsStringAsync(asset.uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
    }

    const parsed = JSON.parse(rawContent) as Partial<ExportArchiveData>;
    if (!parsed || !parsed.stats || !Array.isArray(parsed.mantras)) {
      return {
        success: false,
        message: 'Invalid archive file. Please choose a valid Naam Jaap JSON backup.',
      };
    }

    return {
      success: true,
      data: parsed as ExportArchiveData,
      message: 'Sadhana archive restored successfully.',
    };
  } catch (error) {
    const err = error instanceof Error ? error.message : 'Could not read backup file';
    return { success: false, message: err };
  }
}
