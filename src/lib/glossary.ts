import { OFFLINE_MEANING } from '@/data/offlineMeaning';

/** 关系词查键：原词 + 常见屈折还原，避免 -s/-ed/-ing 形态查不到释义 */
export function relationKeys(word: string): string[] {
  const w = word.trim().toLowerCase();
  const keys = [w];
  if (w.endsWith('ies')) keys.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) keys.push(w.slice(0, -2));
  if (w.endsWith('s')) keys.push(w.slice(0, -1));
  if (w.endsWith('ied')) keys.push(w.slice(0, -3) + 'y');
  if (w.endsWith('ed')) {
    keys.push(w.slice(0, -2));
    keys.push(w.slice(0, -1));
  }
  if (w.endsWith('ing')) {
    keys.push(w.slice(0, -3));
    keys.push(w.slice(0, -3) + 'e');
  }
  return keys;
}

/** 离线释义查询：词书、词典补充、关系词表统一查，不发网络请求 */
export function lookupGlossary(word: string): string | null {
  for (const key of relationKeys(word)) {
    const hit = OFFLINE_MEANING[key];
    if (hit) return hit;
  }
  return null;
}

/** 是否存在离线释义：关系词条只保留返回 true 的词 */
export function hasOfflineMeaning(word: string): boolean {
  return lookupGlossary(word) !== null;
}
