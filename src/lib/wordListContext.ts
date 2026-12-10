// 单词列表的临时顺序：从列表点进详情后，详情页的“下一个”沿用列表顺序（含乱序）。
const KEY = 'vocabulary-app:word-list-context';

export interface WordListContext {
  bookId: string;
  ids: string[];
  type: string;
  sortMode: string;
  savedAt: number;
}

export function saveWordListContext(
  bookId: string,
  ids: string[],
  type: string,
  sortMode: string,
): void {
  try {
    const payload: WordListContext = {
      bookId,
      ids,
      type,
      sortMode,
      savedAt: Date.now(),
    };
    sessionStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // 忽略存储失败，详情页会退回词书原顺序。
  }
}

export function readWordListContext(bookId: string, wordId: string): WordListContext | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const payload = JSON.parse(raw) as WordListContext;
    if (!payload || payload.bookId !== bookId || !Array.isArray(payload.ids)) return null;
    if (!payload.ids.includes(wordId)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function clearWordListContext(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // 静默
  }
}
