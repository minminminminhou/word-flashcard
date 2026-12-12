import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Trophy, RotateCcw, Volume2 } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import type { IWord } from '@/data/wordPool';
import { useWordStore } from '@/hooks/useWordStore';
import ReviewCountSheet from '@/components/ReviewCountSheet';
import { speakWord } from '@/lib/speak';
import { saveWordListContext } from '@/lib/wordListContext';
import { toast } from 'sonner';

const DAILY_KEY = 'vocabulary-app:daily-goal';
const SESSION_KEY = 'vocabulary-app:learn-session';

interface LearnSession {
  bookId: string;
  ids: string[];
  index: number;
  showMeaning: boolean;
}

function readLearnSession(bookId: string): LearnSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as LearnSession;
    if (!data || data.bookId !== bookId || !Array.isArray(data.ids) || data.ids.length === 0) return null;
    return data;
  } catch {
    return null;
  }
}

function getDailyGoal(): number {
  try {
    return parseInt(localStorage.getItem(DAILY_KEY) || '20', 10);
  } catch {
    return 20;
  }
}

/** 今日队列：先排到期的复习词，再用新词补足每日目标；没有任务时给 10 个新词自由学 */
function buildSessionQueue(words: IWord[], newLimit: number): IWord[] {
  const now = Date.now();
  const due = words
    .filter((w) => w.status !== 'passed' && w.nextReview !== null && Date.parse(w.nextReview) <= now)
    .sort((a, b) => Date.parse(a.nextReview as string) - Date.parse(b.nextReview as string));
  const fresh = words.filter(
    (w) => w.status !== 'passed' && w.lastReview === null && w.nextReview === null && w.reviewCount === null,
  );
  const newCount = Math.max(0, newLimit);
  if (due.length > 0) return [...due, ...fresh.slice(0, newCount)];
  return fresh.slice(0, Math.max(newLimit, 10));
}

export default function LearnPage() {
  const { bookId = '' } = useParams();
  const navigate = useNavigate();
  const { getWordsByBook, getTodayStats, passWord, gradeWord, setReviewCount } = useWordStore();

  const book = BOOKS.find((b) => b.id === bookId);
  const isJapanese = book?.id === JP_BOOK_ID;
  const jpLevel = getJPLevel(useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel));

  const remainingGoal = Math.max(0, getDailyGoal() - getTodayStats().learned);
  const savedSession = useRef<LearnSession | null>(readLearnSession(bookId)).current;
  const restoredSession = useRef<{ queue: IWord[]; index: number } | null>(null);
  const [queue, setQueue] = useState<IWord[]>(() => {
    if (savedSession) {
      const byId = new Map(getWordsByBook(bookId).map((w) => [w.id, w]));
      const restored = savedSession.ids.map((id) => byId.get(id)).filter((w): w is IWord => Boolean(w));
      if (restored.length > 0) {
        restoredSession.current = { queue: restored, index: savedSession.index };
        return restored;
      }
    }
    return buildSessionQueue(getWordsByBook(bookId), remainingGoal);
  });
  const [index, setIndex] = useState(() => restoredSession.current?.index ?? 0);
  const [showMeaning, setShowMeaning] = useState(() => savedSession?.showMeaning ?? false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // 离开页面去详情/回退时保留本轮队列和当前位置，避免回来又从第 1 个词开始
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({
        bookId,
        ids: queue.map((w) => w.id),
        index,
        showMeaning,
      } satisfies LearnSession));
    } catch {
      // 静默
    }
  }, [bookId, queue, index, showMeaning]);

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressStart = useRef<{ x: number; y: number } | null>(null);
  const longPressFired = useRef(false);
  const current = queue[index];
  const finished = queue.length === 0 || index >= queue.length;

  const startLongPress = (x: number, y: number) => {
    longPressFired.current = false;
    pressStart.current = { x, y };
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      // 手指已经移动，说明是在滑动，不弹次数设置
      if (!pressStart.current) return;
      longPressFired.current = true;
      setSheetOpen(true);
      setTimeout(() => {
        longPressFired.current = false;
      }, 800);
    }, 500);
  };

  const cancelLongPress = () => {
    pressStart.current = null;
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handlePressMove = (x: number, y: number) => {
    const start = pressStart.current;
    if (!start) return;
    if (Math.abs(x - start.x) > 8 || Math.abs(y - start.y) > 8) {
      cancelLongPress();
    }
  };

  // 点击卡片其他区域：切换释义显隐
  const handleCardTap = () => {
    cancelLongPress();
    if (longPressFired.current) {
      longPressFired.current = false;
      return;
    }
    setShowMeaning((v) => !v);
  };

  // 点击单词本身：进入详情页；把本轮队列顺序一起带过去，详情页的“下一个”才不会跳回原词书顺序
  const handleWordTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    cancelLongPress();
    if (current) {
      saveWordListContext(bookId, queue.map((w) => w.id), 'learn', 'queue');
      const returnTo = encodeURIComponent(`/learn/${bookId}`);
      navigate(`/word/${bookId}/${current.id}?from=learn&returnTo=${returnTo}`);
    }
  };

  const handlePronounce = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      current &&
      !speakWord(
        current.word,
        1,
        current.bookId === 'japanese' ? { lang: 'ja', reading: current.phonetic } : undefined,
      )
    ) {
      toast.info('当前设备不支持语音朗读，可换用系统浏览器打开');
    }
  };

  const goNext = () => {
    setShowMeaning(false);
    setIndex((i) => i + 1);
  };

  const handleGrade = (grade: 'know' | 'vague' | 'forgot') => {
    if (!current) return;
    gradeWord(current.id, grade);
    const tips = {
      know: '记住了，已按遗忘曲线安排下次复习',
      vague: '有点模糊，2 天后再复习一次',
      forgot: '没记住，15 分钟后再出现',
    } as const;
    toast.success(`「${current.word}」${tips[grade]}`);
    goNext();
  };

  const handlePass = () => {
    if (current) {
      passWord(current.id);
      toast.success(`「${current.word}」已标记为已学会`);
      goNext();
    }
  };

  const handleConfirmCount = (count: number) => {
    if (current) {
      setReviewCount(current.id, count);
      toast.success(`「${current.word}」还需背 ${count} 次`);
      goNext();
    }
  };

  const startAnotherSet = () => {
    const words = getWordsByBook(bookId);
    setQueue(buildSessionQueue(words, 10));
    setIndex(0);
    setShowMeaning(false);
  };

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        词书不存在
      </div>
    );
  }

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5">
          <Trophy className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-xl font-bold text-foreground mb-2">本轮学习完成！</h2>
        <p className="text-muted-foreground text-sm mb-8">
          {queue.length === 0 ? '今日没有到期复习，也没有新词任务，明天再来' : `本轮 ${queue.length} 个词已处理完，记忆曲线已排好下次复习`}
        </p>
        <div className="flex gap-3 w-full max-w-xs">
          <button
            onClick={() => navigate(`/book/${bookId}`, { replace: true })}
            className="flex-1 py-3 rounded-xl bg-muted text-foreground font-medium hover-elevate active-elevate-2"
          >
            返回词书
          </button>
          <button
            onClick={startAnotherSet}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-medium flex items-center justify-center gap-2 hover-elevate active-elevate-2"
          >
            <RotateCcw className="w-4 h-4" />
            再学 10 个
          </button>
        </div>
      </div>
    );
  }

  const progress = ((index + 1) / queue.length) * 100;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <button
          onClick={() => navigate(`/book/${bookId}`, { replace: true })}
          className="p-2 -ml-2 hover-elevate rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-sm text-muted-foreground">
          {isJapanese && <span className="mr-1 text-xs">{jpLevel.short} ·</span>}
          {index + 1} / {queue.length}
        </span>
        <div className="w-9" />
      </div>

      {/* 进度条 */}
      <div className="px-4 mb-2">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%`, backgroundColor: book.color }}
          />
        </div>
      </div>

      {/* 单词卡片 */}
      <div className="flex-1 flex items-center justify-center px-5 py-4">
        <div
          onClick={handleCardTap}
          onMouseDown={(e) => startLongPress(e.clientX, e.clientY)}
          onMouseMove={(e) => handlePressMove(e.clientX, e.clientY)}
          onMouseUp={cancelLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={(e) => startLongPress(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchMove={(e) => handlePressMove(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchEnd={cancelLongPress}
          onTouchCancel={cancelLongPress}
          className="w-full bg-card rounded-3xl shadow-lg border border-border p-7 min-h-[380px] flex flex-col cursor-pointer select-none hover-elevate active-elevate-2"
        >
          {/* 单词区域（点击进入详情页） */}
          <div className="text-center mt-4" onClick={handleWordTap}>
            <h2 className="word-headline font-bold text-foreground hover:text-primary transition-colors cursor-pointer">
              {current.word}
            </h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="text-muted-foreground text-sm">{current.phonetic}</span>
              <button
                onClick={handlePronounce}
                className="p-1 rounded-full hover:bg-muted"
              >
                <Volume2 className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
            {current.nextReview !== null && Date.parse(current.nextReview) <= Date.now() ? (
              <span className="inline-block mt-3 text-xs bg-primary/15 text-primary px-2.5 py-1 rounded-full font-medium">
                今日复习
              </span>
            ) : current.reviewCount !== null ? (
              <span className="inline-block mt-3 text-xs bg-accent/15 text-accent px-2.5 py-1 rounded-full font-medium">
                还需背 {current.reviewCount} 次
              </span>
            ) : null}
            <p className="text-[10px] text-muted-foreground/50 mt-2">点击单词查看详情</p>
          </div>

          {/* 释义区域（默认遮挡，点击卡片其他区域切换） */}
          <div className="flex-1 flex items-center justify-center mt-4">
            {showMeaning ? (
              <div className="w-full text-center">
                <p className="text-lg text-foreground font-medium leading-relaxed">{current.translation}</p>
                {current.example && (
                  <div className="mt-5 pt-5 border-t border-border">
                    <p className="text-sm text-foreground/75 italic">"{current.example}"</p>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {current.exampleTranslation}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Eye className="w-7 h-7 opacity-40" />
                <p className="text-xs">先在脑中回忆，点击卡片查看释义</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 释义显隐切换按钮 */}
      <div className="px-5">
        <button
          onClick={() => setShowMeaning((v) => !v)}
          className="w-full py-3 rounded-xl bg-muted text-foreground text-sm font-medium flex items-center justify-center gap-2 hover-elevate active-elevate-2"
        >
          {showMeaning ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showMeaning ? '遮挡释义' : '查看释义'}
        </button>
      </div>

      {/* 底部操作 */}
      <div className="px-5 py-4 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <p className="text-center text-[11px] text-muted-foreground/60 mb-2.5">
          先自己回忆，再按真实感受选择 · 长按卡片设置复习次数
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleGrade('forgot')}
            className="py-3.5 rounded-2xl bg-destructive/10 text-destructive font-semibold text-sm hover-elevate active-elevate-2"
          >
            不认识
          </button>
          <button
            onClick={() => handleGrade('vague')}
            className="py-3.5 rounded-2xl bg-amber-500/10 text-amber-600 font-semibold text-sm hover-elevate active-elevate-2"
          >
            模糊
          </button>
          <button
            onClick={() => handleGrade('know')}
            className="py-3.5 rounded-2xl bg-primary text-white font-semibold text-sm hover-elevate active-elevate-2"
          >
            认识
          </button>
        </div>
        <button
          onClick={handlePass}
          className="w-full mt-2 py-2.5 rounded-xl bg-muted text-muted-foreground text-xs font-medium hover-elevate active-elevate-2"
        >
          过（已掌握，不再进入复习）
        </button>
      </div>

      <ReviewCountSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        word={current?.word ?? ''}
        currentCount={current?.reviewCount ?? null}
        onConfirm={handleConfirmCount}
      />
    </div>
  );
}
