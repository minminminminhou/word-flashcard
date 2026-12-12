// 日语当前级别：全 App 共用，存 localStorage；切换后首页/列表/学习/速刷一起变
import { JP_LEVELS } from './japanese';

const KEY = 'vocabulary-app:japanese-level';
const listeners = new Set<(id: string) => void>();

function read(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && JP_LEVELS.some((l) => l.id === saved)) return saved;
  } catch {
    // 静默
  }
  return 'intro';
}

let current = read();

export function getJapaneseLevel(): string {
  return current;
}

export function setJapaneseLevel(id: string): void {
  if (!JP_LEVELS.some((l) => l.id === id) || id === current) return;
  current = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // 静默
  }
  for (const listener of listeners) listener(id);
}

export function subscribeJapaneseLevel(listener: (id: string) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getJapaneseLevelName(id = current): string {
  return JP_LEVELS.find((l) => l.id === id)?.name ?? JP_LEVELS[0].name;
}
