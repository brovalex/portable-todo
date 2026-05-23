import { File, Directory } from 'expo-file-system';
import { Platform } from 'react-native';

function ensureFileUri(path: string): string {
  if (path.startsWith('file://') || path.startsWith('content://')) return path;
  return 'file://' + path;
}

export async function readFile(path: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return readWebFile(path);
    const file = new File(ensureFileUri(path));
    if (!file.exists) return null;
    return await file.text();
  } catch {
    return null;
  }
}

export function writeFile(path: string, content: string): boolean {
  try {
    if (Platform.OS === 'web') return writeWebFile(path, content);
    const uri = ensureFileUri(path);
    const file = new File(uri);
    // Ensure parent directory exists
    const dirUri = uri.substring(0, uri.lastIndexOf('/') + 1);
    const dir = new Directory(dirUri);
    if (!dir.exists) dir.create({ intermediates: true });
    file.write(content);
    return true;
  } catch {
    return false;
  }
}

export async function appendLine(path: string, line: string): Promise<boolean> {
  const existing = (await readFile(path)) ?? '';
  const newContent =
    existing === '' || existing.endsWith('\n')
      ? existing + line + '\n'
      : existing + '\n' + line + '\n';
  return writeFile(path, newContent);
}

// Web storage fallback using localStorage
const WEB_STORAGE_PREFIX = 'portable-todo:file:';

function readWebFile(path: string): string | null {
  try {
    return localStorage.getItem(WEB_STORAGE_PREFIX + path);
  } catch {
    return null;
  }
}

function writeWebFile(path: string, content: string): boolean {
  try {
    localStorage.setItem(WEB_STORAGE_PREFIX + path, content);
    return true;
  } catch {
    return false;
  }
}
