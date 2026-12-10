// EXPORTS: WordStoreContext, useWordStore, WordStoreValue, WordProgress
import { createContext, useContext } from 'react';
import type { IWord } from '@/data/wordPool';

export interface WordProgress {
  status: 'unlearned' | 'passed';
  reviewCount: number | null;
  /** 记忆阶段 0-7，0 表示刚忘记/新词 */
  stage?: number;
  /** 下次复习时间（ISO 字符串），空表示还没进入复习计划 */
  nextReview?: string | null;
  /** 最近一次复习时间 */
  lastReview?: string | null;
  /** 遗忘次数 */
  lapses?: number;
  /** 是否收藏 */
  bookmarked?: boolean;
  /** 用户笔记 */
  note?: string;
  /** 答错次数（选择题/拼写） */
  wrongCount?: number;
}

export interface DailyRecord {
  date: string;
  learned: number;
  passed: number;
  reviewed: number;
}

export interface WordStoreValue {
  getWordsByBook: (bookId: string) => IWord[];
  getAllWords: () => IWord[];
  passWord: (id: string) => void;
  gradeWord: (id: string, grade: 'know' | 'vague' | 'forgot') => void;
  /** 选择题/拼写答对一次：有剩余次数的减 1，没给过次数的直接判为已掌握 */
  answerCorrect: (id: string) => void;
  markWrong: (id: string) => void;
  toggleBookmark: (id: string) => void;
  setNote: (id: string, note: string) => void;
  setReviewCount: (id: string, count: number) => void;
  adjustReviewCount: (id: string, delta: number) => void;
  /** 撤销“过”：把已掌握改回未学（同拼写的其他词书副本一起撤销） */
  unpassWord: (id: string) => void;
  resetWord: (id: string) => void;
  getActiveReviewCounts: (bookId: string) => number[];
  getBookStats: (bookId: string) => { total: number; passed: number; reviewing: number; unlearned: number; due: number; fresh: number };
  getTotalStats: () => { totalWords: number; totalPassed: number; totalReviewing: number; daysLearned: number; totalDue: number; totalBookmarked: number };
  getDailyRecords: () => DailyRecord[];
  getTodayStats: () => { learned: number; passed: number; reviewed: number };
}

export const WordStoreContext = createContext<WordStoreValue | null>(null);

export function useWordStore() {
  const ctx = useContext(WordStoreContext);
  if (!ctx) throw new Error('useWordStore must be used within WordStoreProvider');
  return ctx;
}
