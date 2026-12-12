import { useEffect, useMemo, useState, useCallback, useSyncExternalStore } from 'react';
import { BOOKS } from '@/data/books';
import { buildWordsForBook, ALL_WORDS, type IWord } from '@/data/wordPool';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import { WordStoreContext, type WordStoreValue, type WordProgress, type DailyRecord } from '@/hooks/useWordStore';
import { dataKeys, getCurrentUser, migrateLegacyStorage } from '@/data/accountStore';

const NS = 'vocabulary-app';

function loadProgress(uid: string | null): Record<string, WordProgress> {
  migrateLegacyStorage(uid);
  const keys = dataKeys(uid);
  // 主键、自动备份、最近一次非空快照三处都读，取词条最多的一份。
  // 升级只改代码/包，不动 localStorage；即使主键被写空，也能从备份恢复。
  let best: Record<string, WordProgress> = {};
  let bestCount = 0;
  for (const key of [keys.progress, keys.progressBackup, keys.progressLastGood]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, WordProgress>;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) continue;
      const count = Object.keys(parsed).length;
      if (count > bestCount) {
        best = parsed;
        bestCount = count;
      }
    } catch {
      // 损坏的一份跳过，继续读下一份
    }
  }
  return best;
}

function loadDailyRecords(uid: string | null): DailyRecord[] {
  migrateLegacyStorage(uid);
  const keys = dataKeys(uid);
  let best: DailyRecord[] = [];
  let bestCount = 0;
  for (const key of [keys.daily, keys.dailyBackup, keys.dailyLastGood]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as DailyRecord[];
      if (!Array.isArray(parsed)) continue;
      if (parsed.length > bestCount) {
        best = parsed;
        bestCount = parsed.length;
      }
    } catch {
      // 跳过损坏记录
    }
  }
  return best;
}

function normalizeWord(word: string): string {
  return word.trim().toLowerCase();
}

function getLocalDateStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getToday(): string {
  return getLocalDateStr();
}

function applyProgress(
  words: IWord[],
  progress: Record<string, WordProgress>,
  passedLemmas: Set<string>,
): IWord[] {
  return words.map((w) => {
    const p = progress[w.id];
    const sharedPassed = passedLemmas.has(normalizeWord(w.word));
    if (!p && !sharedPassed) return w;
    return {
      ...w,
      status: sharedPassed ? 'passed' : (p?.status ?? w.status),
      reviewCount: sharedPassed ? null : (p?.reviewCount ?? w.reviewCount),
      stage: sharedPassed ? PASSED_STAGE : (p?.stage ?? w.stage),
      nextReview: sharedPassed ? null : (p?.nextReview ?? w.nextReview),
      lastReview: p?.lastReview ?? w.lastReview,
      lapses: p?.lapses ?? w.lapses,
      bookmarked: p?.bookmarked ?? w.bookmarked,
      note: p?.note ?? w.note,
      wrongCount: p?.wrongCount ?? w.wrongCount,
    };
  });
}

// 遗忘曲线：2、4、7、15、30、60、120 天（首轮不安排在次日）
const SRS_DAYS = [2, 4, 7, 15, 30, 60, 120];
/** 已掌握标记，和记忆阶段数字分开，避免"第 7 阶段"与"过"混为一谈 */
const PASSED_STAGE = 99;

function scheduleNext(stage: number, grade: 'know' | 'vague' | 'forgot') {
  if (grade === 'forgot') {
    return { stage: 0, nextReview: new Date(Date.now() + 15 * 60 * 1000).toISOString() };
  }
  if (grade === 'vague') {
    // 模糊：阶段不前进，隔一个最短间隔（2 天）再看
    return { stage: Math.max(stage, 1), nextReview: new Date(Date.now() + SRS_DAYS[0] * 24 * 60 * 60 * 1000).toISOString() };
  }
  const nextStage = Math.min(stage + 1, SRS_DAYS.length);
  const days = SRS_DAYS[nextStage - 1] ?? 120;
  return { stage: nextStage, nextReview: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() };
}

export default function WordStoreProvider({ children }: { children: React.ReactNode }) {
  const [uid, setUid] = useState<string | null>(() => {
    const u = getCurrentUser();
    return u ? u.id : null;
  });
  const [progress, setProgress] = useState<Record<string, WordProgress>>(() => loadProgress(uid));
  const [dailyRecords, setDailyRecords] = useState<DailyRecord[]>(() => loadDailyRecords(uid));
  const japaneseLevel = useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel);

  // 已过的词按“单词拼写”共享，而不是按词书 id 分开。
  // 这样四级里过了的词，切到六级/考研后不会要求再背一遍。
  // 日语例外：同一汉字在不同级别可能是不同读音/词义，只按日语自己的词条 id 记进度，
  // 否则 N5 过了「生」，N3 的「生」也会被误判成已掌握。
  const passedLemmas = useMemo(() => {
    const set = new Set<string>();
    for (const w of ALL_WORDS) {
      if (w.bookId === 'japanese') continue;
      if (progress[w.id]?.status === 'passed') set.add(normalizeWord(w.word));
    }
    return set;
  }, [progress]);

  // 账号切换（登录/注册/退出）：重新载入该用户的数据
  useEffect(() => {
    const onChange = () => {
      const u = getCurrentUser();
      const nextUid = u ? u.id : null;
      setUid(nextUid);
      setProgress(loadProgress(nextUid));
      setDailyRecords(loadDailyRecords(nextUid));
    };
    window.addEventListener('account-changed', onChange);
    return () => window.removeEventListener('account-changed', onChange);
  }, []);

  // 持久化进度，并同步写一份自动备份
  useEffect(() => {
    try {
      const keys = dataKeys(uid);
      // 空进度绝不覆盖已有快照：防止启动瞬间读失败，把用户历史学习记录冲掉。
      if (Object.keys(progress).length === 0) {
        const hasExisting = [keys.progress, keys.progressBackup, keys.progressLastGood].some((key) => {
          const raw = localStorage.getItem(key);
          if (!raw) return false;
          try {
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) && Object.keys(parsed).length > 0;
          } catch {
            return true; // 损坏但非空的旧数据也先保留，不能直接覆盖
          }
        });
        if (hasExisting) return;
      }
      const json = JSON.stringify(progress);
      localStorage.setItem(keys.progress, json);
      localStorage.setItem(keys.progressBackup, json);
      // 只有非空进度才刷新“最近一次好数据”，避免一次异常写入把恢复点抹掉
      if (Object.keys(progress).length > 0) {
        localStorage.setItem(keys.progressLastGood, json);
      }
    } catch {
      // 静默降级
    }
  }, [progress, uid]);

  // 持久化每日记录，并同步写一份自动备份
  useEffect(() => {
    try {
      const keys = dataKeys(uid);
      if (dailyRecords.length === 0) {
        const hasExisting = [keys.daily, keys.dailyBackup, keys.dailyLastGood].some((key) => {
          const raw = localStorage.getItem(key);
          if (!raw) return false;
          try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length > 0;
          } catch {
            return true;
          }
        });
        if (hasExisting) return;
      }
      const json = JSON.stringify(dailyRecords);
      localStorage.setItem(keys.daily, json);
      localStorage.setItem(keys.dailyBackup, json);
      if (dailyRecords.length > 0) {
        localStorage.setItem(keys.dailyLastGood, json);
      }
    } catch {
      // 静默
    }
  }, [dailyRecords, uid]);

  // 记录学习活动
  const recordActivity = useCallback((type: 'learned' | 'passed' | 'reviewed') => {
    const today = getToday();
    setDailyRecords((prev) => {
      const existing = prev.find((r) => r.date === today);
      if (existing) {
        return prev.map((r) =>
          r.date === today ? { ...r, [type]: r[type] + 1 } : r
        );
      }
      return [...prev, { date: today, learned: type === 'learned' ? 1 : 0, passed: type === 'passed' ? 1 : 0, reviewed: type === 'reviewed' ? 1 : 0 }];
    });
  }, []);

  const updateWord = useCallback((id: string, patch: Partial<WordProgress>) => {
    setProgress((prev) => ({
      ...prev,
      [id]: { status: 'unlearned', reviewCount: null, ...prev[id], ...patch },
    }));
  }, []);

  const passWord = useCallback((id: string) => {
    // 已经「过」过的词（含其他词书共享的）不重复计入当日数据
    const target = ALL_WORDS.find((w) => w.id === id);
    const already = progress[id]?.status === 'passed'
      || (target ? passedLemmas.has(normalizeWord(target.word)) : false);
    if (already) return;
    const current = progress[id];
    const isNew = !current || (
      !current.lastReview &&
      (current.stage ?? 0) === 0 &&
      current.nextReview === null &&
      current.reviewCount === null
    );
    updateWord(id, { status: 'passed', reviewCount: null, nextReview: null, stage: PASSED_STAGE });
    // 从没学过就直接「过」，也要算作今天新学了一个词
    if (isNew) recordActivity('learned');
    recordActivity('passed');
  }, [progress, passedLemmas, updateWord, recordActivity]);

  const gradeWord = useCallback((id: string, grade: 'know' | 'vague' | 'forgot') => {
    const current = progress[id];
    const target = ALL_WORDS.find((w) => w.id === id);
    if (current?.status === 'passed' || (target ? passedLemmas.has(normalizeWord(target.word)) : false)) return;
    const isNew = !current || (
      !current.lastReview &&
      (current.stage ?? 0) === 0 &&
      current.nextReview === null &&
      current.reviewCount === null
    );
    const stage = current?.stage ?? 0;
    const schedule = scheduleNext(stage, grade);
    let reviewCount = current?.reviewCount ?? null;
    let status: 'unlearned' | 'passed' = 'unlearned';

    // 手动设置过「还需背 N 次」的词：认识一次就减一次，减到 0 自动算「过」
    if (grade === 'know' && reviewCount !== null && reviewCount > 0) {
      reviewCount -= 1;
      if (reviewCount <= 0) {
        reviewCount = null;
        status = 'passed';
      }
    } else if (grade === 'know' && reviewCount === null && stage >= SRS_DAYS.length) {
      // 走完 8 个记忆阶段仍然认识，正式标记为已掌握
      status = 'passed';
    }

    updateWord(id, {
      stage: status === 'passed' ? 7 : schedule.stage,
      nextReview: status === 'passed' ? null : schedule.nextReview,
      lastReview: new Date().toISOString(),
      lapses: (current?.lapses ?? 0) + (grade === 'forgot' ? 1 : 0),
      reviewCount,
      status,
    });
    recordActivity(isNew ? 'learned' : 'reviewed');
    if (status === 'passed') recordActivity('passed');
  }, [progress, passedLemmas, updateWord, recordActivity]);

  // 选择题 / 拼写测试答对的统一处理：
  // 有剩余次数 → 减一次（算复习过一次）；减到 0 或本来没给过次数 → 直接判为已掌握
  const answerCorrect = useCallback((id: string) => {
    const target = ALL_WORDS.find((w) => w.id === id);
    const current = progress[id];
    if (current?.status === 'passed' || (target ? passedLemmas.has(normalizeWord(target.word)) : false)) {
      return;
    }
    const reviewCount = current?.reviewCount ?? null;
    if (reviewCount !== null && reviewCount > 0) {
      if (reviewCount - 1 <= 0) {
        updateWord(id, {
          status: 'passed',
          reviewCount: null,
          nextReview: null,
          stage: PASSED_STAGE,
          lastReview: new Date().toISOString(),
        });
        recordActivity('reviewed');
        recordActivity('passed');
      } else {
        updateWord(id, {
          reviewCount: reviewCount - 1,
          lastReview: new Date().toISOString(),
          nextReview: new Date(Date.now() + SRS_DAYS[0] * 24 * 60 * 60 * 1000).toISOString(),
        });
        recordActivity('reviewed');
      }
      return;
    }
    passWord(id);
  }, [progress, passedLemmas, updateWord, recordActivity, passWord]);

  const markWrong = useCallback((id: string) => {
    const current = progress[id];
    updateWord(id, { wrongCount: (current?.wrongCount ?? 0) + 1 });
  }, [progress, updateWord]);

  const toggleBookmark = useCallback((id: string) => {
    const current = progress[id];
    updateWord(id, { bookmarked: !(current?.bookmarked ?? false) });
  }, [progress, updateWord]);

  const setNote = useCallback((id: string, note: string) => {
    updateWord(id, { note });
  }, [updateWord]);

  const setReviewCount = useCallback((id: string, count: number) => {
    const alreadyPassed = progress[id]?.status === 'passed';
    if (count <= 0) {
      updateWord(id, { status: 'passed', reviewCount: null, nextReview: null, stage: PASSED_STAGE });
      if (!alreadyPassed) recordActivity('passed');
    } else {
      updateWord(id, {
        reviewCount: count,
        status: 'unlearned',
        // 按艾宾浩斯曲线：指定次数后第一次复习排到 2 天后，不再压在当天
        nextReview: new Date(Date.now() + SRS_DAYS[0] * 24 * 60 * 60 * 1000).toISOString(),
      });
      // 分配「还需背几次」只是排计划，不算复习过一次，避免把当日复习额度吃掉
    }
  }, [progress, updateWord, recordActivity]);

  const adjustReviewCount = useCallback((id: string, delta: number) => {
    const current = progress[id];
    // 没背过的词（没有分配过复习次数）不允许减少次数
    if (delta < 0 && current?.reviewCount === undefined) return;
    if (delta < 0 && current?.reviewCount === null) return;
    const currentCount = current?.reviewCount ?? 0;
    // 减少幅度不能超过当前剩余次数；减到 0 就是已经学会
    const appliedDelta = delta < 0 ? Math.max(delta, -currentCount) : delta;
    const next = currentCount + appliedDelta;
    if (next <= 0) {
      updateWord(id, { status: 'passed', reviewCount: null, nextReview: null, stage: PASSED_STAGE });
      if (current?.status !== 'passed') recordActivity('passed');
    } else {
      updateWord(id, {
        status: 'unlearned',
        reviewCount: next,
        nextReview: new Date(Date.now() + SRS_DAYS[0] * 24 * 60 * 60 * 1000).toISOString(),
      });
      // 同上：调次数不是复习，不占当日复习额度
    }
  }, [progress, updateWord, recordActivity]);

  const resetWord = useCallback((id: string) => {
    setProgress((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  // 撤销“过”：恢复成未学。
  // “过”是按单词拼写跨词书共享的，所以同拼写的其他副本也要一起撤销，
  // 否则用户在四级里点了撤销，切到六级还是显示已掌握。
  const unpassWord = useCallback((id: string) => {
    const target = ALL_WORDS.find((w) => w.id === id);
    const lemma = target ? normalizeWord(target.word) : null;
    const sharedAcrossBooks = target?.bookId !== 'japanese';
    setProgress((prev) => {
      const next = { ...prev };
      let cleared = 0;
      for (const key of Object.keys(next)) {
        const item = next[key];
        if (item?.status !== 'passed') continue;
        const w = ALL_WORDS.find((x) => x.id === key);
        const sameLemma = sharedAcrossBooks
          && lemma !== null
          && w !== undefined
          && w.bookId !== 'japanese'
          && normalizeWord(w.word) === lemma;
        if (key === id || sameLemma) {
          next[key] = {
            ...item,
            status: 'unlearned',
            reviewCount: null,
            stage: 0,
            nextReview: null,
            lastReview: null,
          };
          cleared += 1;
        }
      }
      if (cleared === 0) {
        next[id] = {
          status: 'unlearned',
          reviewCount: null,
          stage: 0,
          nextReview: null,
          lastReview: null,
          lapses: prev[id]?.lapses ?? 0,
          bookmarked: prev[id]?.bookmarked ?? false,
          note: prev[id]?.note ?? '',
          wrongCount: prev[id]?.wrongCount ?? 0,
        };
      }
      return next;
    });
  }, []);

  const getWordsByBook = useCallback(
    (bookId: string) => {
      const book = BOOKS.find((b) => b.id === bookId);
      if (!book) return [];
      return applyProgress(buildWordsForBook(book.id, japaneseLevel), progress, passedLemmas);
    },
    [progress, passedLemmas, japaneseLevel]
  );

  const getAllWords = useCallback(
    () => applyProgress(ALL_WORDS, progress, passedLemmas),
    [progress, passedLemmas]
  );

  const getActiveReviewCounts = useCallback(
    (bookId: string) => {
      const counts = new Set<number>();
      const book = BOOKS.find((b) => b.id === bookId);
      if (!book) return [];
      const words = applyProgress(buildWordsForBook(book.id, japaneseLevel), progress, passedLemmas);
      for (const w of words) {
        if (w.reviewCount !== null && w.reviewCount > 0 && w.status !== 'passed') {
          counts.add(w.reviewCount);
        }
      }
      return Array.from(counts).sort((a, b) => a - b);
    },
    [progress, passedLemmas, japaneseLevel]
  );

  const getBookStats = useCallback(
    (bookId: string) => {
      const words = getWordsByBook(bookId);
      const now = Date.now();
      const total = words.length;
      const passed = words.filter((w) => w.status === 'passed').length;
      const reviewing = words.filter(
        (w) => w.status !== 'passed' && (w.lastReview !== null || w.nextReview !== null || w.reviewCount !== null),
      ).length;
      const due = words.filter(
        (w) => w.status !== 'passed' && w.nextReview !== null && Date.parse(w.nextReview) <= now,
      ).length;
      const fresh = words.filter(
        (w) => w.status !== 'passed' && w.lastReview === null && w.nextReview === null && w.reviewCount === null,
      ).length;
      return { total, passed, reviewing, unlearned: total - passed - reviewing, due, fresh };
    },
    [getWordsByBook]
  );

  const getTotalStats = useCallback(() => {
    // 不同词书有大量重复词，总览按“拼写”去重，避免同一词被算三次
    const all = applyProgress(ALL_WORDS, progress, passedLemmas);
    const unique = new Map<string, IWord>();
    for (const w of all) {
      const key = normalizeWord(w.word);
      if (!unique.has(key) || w.status === 'passed') unique.set(key, w);
    }
    const words = Array.from(unique.values());
    const totalWords = words.length;
    const totalPassed = words.filter((w) => w.status === 'passed').length;
    const totalReviewing = words.filter(
      (w) => w.status !== 'passed' && (w.lastReview !== null || w.nextReview !== null || w.reviewCount !== null),
    ).length;
    const totalDue = words.filter(
      (w) => w.status !== 'passed' && w.nextReview !== null && Date.parse(w.nextReview) <= Date.now(),
    ).length;
    // 学习天数只按「当天有过实际操作」计算，打开 App 不算打卡
    const daysLearned = dailyRecords.filter(
      (r) => r.learned + r.passed + r.reviewed > 0,
    ).length;
    const totalBookmarked = Object.values(progress).filter((p) => p.bookmarked).length;
    return { totalWords, totalPassed, totalReviewing, daysLearned, totalDue, totalBookmarked };
  }, [progress, passedLemmas, dailyRecords]);

  const getDailyRecords = useCallback(() => {
    return dailyRecords;
  }, [dailyRecords]);

  const getTodayStats = useCallback(() => {
    const today = getToday();
    const todayRecord = dailyRecords.find((r) => r.date === today);
    return {
      learned: todayRecord?.learned ?? 0,
      passed: todayRecord?.passed ?? 0,
      reviewed: todayRecord?.reviewed ?? 0,
    };
  }, [dailyRecords]);

  const value: WordStoreValue = {
    getWordsByBook,
    getAllWords,
    passWord,
    gradeWord,
    answerCorrect,
    markWrong,
    toggleBookmark,
    setNote,
    setReviewCount,
    adjustReviewCount,
    unpassWord,
    resetWord,
    getActiveReviewCounts,
    getBookStats,
    getTotalStats,
    getDailyRecords,
    getTodayStats,
  };

  return <WordStoreContext.Provider value={value}>{children}</WordStoreContext.Provider>;
}
