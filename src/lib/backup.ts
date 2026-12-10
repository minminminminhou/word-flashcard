import { Clipboard } from '@capacitor/clipboard';

const BACKUP_PREFIX = 'vocabulary-app:';
const FORMAT = 'word-memory-backup';

interface BackupPayload {
  format: string;
  version: number;
  createdAt: string;
  data: Record<string, string>;
}

function isBackupKey(key: string): boolean {
  return key.startsWith(BACKUP_PREFIX) && !key.includes(':learn-session');
}

export function collectBackup(): BackupPayload {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key || !isBackupKey(key)) continue;
    const value = localStorage.getItem(key);
    if (value !== null) data[key] = value;
  }
  return {
    format: FORMAT,
    version: 1,
    createdAt: new Date().toISOString(),
    data,
  };
}

/** 备份文本：直接展示在界面上供复制，不依赖下载/文件选择器，WebView 里也能用 */
export function buildBackupText(): { text: string; count: number } {
  const payload = collectBackup();
  return { text: JSON.stringify(payload), count: Object.keys(payload.data).length };
}

async function writeClipboard(text: string): Promise<void> {
  try {
    await Clipboard.write({ string: text });
    return;
  } catch {
    // 原生剪贴板不可用时退回浏览器方案
  }
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // 最后退回 execCommand（WebView 老内核可用）
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  ta.remove();
  if (!ok) throw new Error('复制失败');
}

export async function copyText(text: string): Promise<void> {
  await writeClipboard(text);
}

async function readClipboard(): Promise<string> {
  try {
    const { value } = await Clipboard.read();
    if (value) return value;
  } catch {
    // 落到浏览器剪贴板
  }
  return navigator.clipboard.readText();
}

export async function readClipboardText(): Promise<string> {
  return readClipboard();
}

/** 用备份文本恢复；返回恢复的键数量 */
export async function restoreBackupText(text: string): Promise<number> {
  const raw = (text || '').trim();
  if (!raw) throw new Error('备份内容是空的');
  let payload: BackupPayload;
  try {
    payload = JSON.parse(raw) as BackupPayload;
  } catch {
    throw new Error('这段内容不是备份数据');
  }
  if (!payload || payload.format !== FORMAT || !payload.data || typeof payload.data !== 'object') {
    throw new Error('备份格式不对');
  }
  let restored = 0;
  for (const [key, value] of Object.entries(payload.data)) {
    if (!isBackupKey(key) || typeof value !== 'string') continue;
    localStorage.setItem(key, value);
    restored += 1;
  }
  if (restored === 0) throw new Error('备份里没有可恢复的数据');
  return restored;
}

export async function copyBackupToClipboard(): Promise<number> {
  const { text, count } = buildBackupText();
  await writeClipboard(text);
  return count;
}

export async function restoreBackupFromClipboard(): Promise<number> {
  return restoreBackupText(await readClipboard());
}
