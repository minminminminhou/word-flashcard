// 当前默认词书的读写与广播：任何页面切换后，学习首页都能立刻同步
export const CURRENT_BOOK_KEY = 'vocabulary-app:current-book';
const EVENT = 'vocabulary-app:current-book-changed';

export function getCurrentBookId(): string {
  try {
    return localStorage.getItem(CURRENT_BOOK_KEY) || 'cet4';
  } catch {
    return 'cet4';
  }
}

export function setCurrentBookId(id: string): void {
  try {
    localStorage.setItem(CURRENT_BOOK_KEY, id);
    window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
  } catch {
    // 静默
  }
}

export function subscribeCurrentBook(listener: (id: string) => void): () => void {
  const handler = (e: Event) => listener((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
