import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, SkipBack, SkipForward, Zap, RotateCcw, Check, Ban, ArrowLeft } from 'lucide-react';
import type { IWord } from '@/data/wordPool';
import { speakWord } from '@/lib/speak';

const DWELL_OPTIONS = [1, 1.5, 2, 3, 5];
const DWELL_KEY = 'rapidReviewDwell';

interface RapidReviewProps {
  open: boolean;
  onClose: () => void;
  words: IWord[];
  title: string;
  resumeKey?: string;
  onPass?: (word: IWord) => void;
  onUnpass?: (word: IWord) => void;
}

/** 速刷：从上次退出位置继续，每词停留时长可选；停留 1 秒时用 1.5 倍语速。 */
export default function RapidReview({ open, onClose, words, title, resumeKey, onPass, onUnpass }: RapidReviewProps) {
  const [queue, setQueue] = useState<IWord[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showMeaning, setShowMeaning] = useState(true);
  const [passedCount, setPassedCount] = useState(0);
  const [resumedFrom, setResumedFrom] = useState(0);
  const passedIdsRef = useRef<Set<string>>(new Set());
  const unpassedIdsRef = useRef<Set<string>>(new Set());
  const skipNextSaveRef = useRef(false);
  const [dwell, setDwell] = useState<number>(() => {
    const saved = Number(localStorage.getItem(DWELL_KEY));
    return DWELL_OPTIONS.includes(saved) ? saved : 2;
  });
  const wakeLockRef = useRef<{ release?: () => Promise<void> } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const indexRef = useRef(0);
  indexRef.current = index;
  const totalRef = useRef(0);
  totalRef.current = queue.length;
  const finishedRef = useRef(false);
  finishedRef.current = finished;
  const positionKey = `rapidReviewPos:${resumeKey || title}`;

  const total = queue.length;
  const current = queue[Math.min(index, Math.max(total - 1, 0))];
  // 停留 1 秒时声音容易还没念完就切词，语速提到 1.5 倍；1.5 秒及以上正常语速
  const speechRate = dwell <= 1 ? 1.5 : 1;

  const savePosition = () => {
    if (!open || totalRef.current <= 0 || finishedRef.current) return;
    localStorage.setItem(positionKey, String(Math.min(indexRef.current, totalRef.current - 1)));
  };
  const savePositionRef = useRef(savePosition);
  savePositionRef.current = savePosition;
  const handleClose = () => {
    savePositionRef.current();
    onCloseRef.current();
  };
  const handleCloseRef = useRef(handleClose);
  handleCloseRef.current = handleClose;

  // 打开时对当前列表拍一份快照：速刷途中点“过”会改动列表，快照保证索引不乱跳
  useEffect(() => {
    if (!open) return;
    const saved = Number(localStorage.getItem(positionKey));
    const start = Number.isInteger(saved) && saved > 0 && saved < words.length ? saved : 0;
    skipNextSaveRef.current = true;
    setQueue(words);
    setIndex(start);
    setResumedFrom(start);
    setFinished(false);
    setPlaying(true);
    setPassedCount(0);
    passedIdsRef.current = new Set();
    unpassedIdsRef.current = new Set();
    // 只在打开瞬间取一次 words，不跟随列表实时刷新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // 每到一个新词就记住位置；退出后下次从同一个词继续
  useEffect(() => {
    if (!open || finished || total === 0 || queue.length === 0) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    localStorage.setItem(positionKey, String(Math.min(index, total - 1)));
  }, [open, finished, index, total, queue.length, positionKey]);

  // 刷完一轮后清掉断点，下次从头开始
  useEffect(() => {
    if (finished) localStorage.removeItem(positionKey);
  }, [finished, positionKey]);

  // 给速刷加一层历史记录：侧滑/系统返回直接退回列表，并记住当前位置
  useEffect(() => {
    if (!open) return;
    let pushed = false;
    try {
      window.history.pushState({ ...window.history.state, rapidReview: true }, '');
      pushed = true;
    } catch {
      // 某些 WebView 不允许改历史，退回只靠返回键/左上角
    }
    const onPop = () => {
      if (!pushed) return;
      pushed = false;
      handleCloseRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (pushed) {
        pushed = false;
        window.history.back();
      }
    };
  }, [open]);

  // 打开期间锁住底层列表滚动，避免手指滑动把速刷页顶上去
  useEffect(() => {
    if (!open) return;
    const { body } = document;
    const prevOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    return () => {
      body.style.overflow = prevOverflow;
    };
  }, [open]);

  // 接管返回键：Android 返回键会向页面派发 Escape，桌面端按 Esc 同样能退出速刷
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      handleCloseRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // 逐步推进：播报当前词 → 停留 → 下一个
  useEffect(() => {
    if (!open || !playing) return;
    const word = queue[index];
    if (!word) return;
    speakWord(
      word.word,
      speechRate,
      word.bookId === 'japanese' ? { lang: 'ja', reading: word.phonetic } : undefined,
    );
    const timer = window.setTimeout(() => {
      if (index + 1 >= total) {
        setPlaying(false);
        setFinished(true);
      } else {
        setIndex(index + 1);
      }
    }, Math.round(dwell * 1000));
    return () => window.clearTimeout(timer);
  }, [open, playing, index, dwell, speechRate, queue, total]);

  // 屏幕常亮，避免刷到一半自动锁屏
  useEffect(() => {
    if (!open) return;
    let disposed = false;
    (async () => {
      try {
        const wl = (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release?: () => Promise<void> }> } }).wakeLock;
        if (!wl) return;
        const lock = await wl.request('screen');
        if (disposed) {
          lock.release?.();
          return;
        }
        wakeLockRef.current = lock;
      } catch {
        /* 部分 WebView 不支持，忽略 */
      }
    })();
    return () => {
      disposed = true;
      wakeLockRef.current?.release?.().catch(() => undefined);
      wakeLockRef.current = null;
    };
  }, [open]);

  if (!open) return null;

  const pickDwell = (v: number) => {
    setDwell(v);
    localStorage.setItem(DWELL_KEY, String(v));
  };

  const goPrev = () => {
    setFinished(false);
    setIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    if (index + 1 >= total) {
      setPlaying(false);
      setFinished(true);
      return;
    }
    setIndex((i) => Math.min(total - 1, i + 1));
  };

  const passCurrent = () => {
    if (!current) return;
    passedIdsRef.current.add(current.id);
    unpassedIdsRef.current.delete(current.id);
    setPassedCount((c) => c + 1);
    onPass?.(current);
    if (index + 1 >= total) {
      setPlaying(false);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const unpassCurrent = () => {
    if (!current) return;
    unpassedIdsRef.current.add(current.id);
    passedIdsRef.current.delete(current.id);
    setPassedCount((c) => Math.max(0, c - 1));
    onUnpass?.(current);
    if (index + 1 >= total) {
      setPlaying(false);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const isCurrentPassed = !!current && !unpassedIdsRef.current.has(current.id) &&
    (current.status === 'passed' || passedIdsRef.current.has(current.id));

  const restart = () => {
    localStorage.removeItem(positionKey);
    const left = words.filter((w) => !passedIdsRef.current.has(w.id));
    setQueue(left);
    setIndex(0);
    setResumedFrom(0);
    setFinished(left.length === 0);
    setPlaying(left.length > 0);
    setPassedCount(0);
  };

  const remainMinutes = Math.max(1, Math.ceil(((total - index) * dwell) / 60));
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      data-state="open"
      className="fixed inset-0 z-[80] bg-background flex flex-col overflow-hidden h-[100dvh]"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top) + 0.5rem)',
        paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.5rem)',
      }}
    >
      {/* 顶部 */}
      <div className="flex items-center gap-3 px-4 h-12 shrink-0">
        <button
          onClick={handleClose}
          aria-label="返回单词列表"
          className="flex items-center gap-1 p-2 -ml-2 rounded-lg hover-elevate active-elevate-2"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
          <span className="text-xs text-foreground/80">返回</span>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-primary" />
            速刷 · {title}
            {resumedFrom > 0 && index === resumedFrom && (
              <span className="text-[10px] font-normal text-primary/80 whitespace-nowrap">
                从第 {resumedFrom + 1} 个继续
              </span>
            )}
          </p>
        </div>
        {passedCount > 0 && (
          <span className="text-[11px] text-success tabular-nums">已过 {passedCount}</span>
        )}
        <span className="text-xs text-muted-foreground tabular-nums">
          {Math.min(index + 1, total)} / {total}
        </span>
      </div>

      {/* 进度条 */}
      <div className="h-1 bg-muted mx-4 rounded-full overflow-hidden shrink-0">
        <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      {/* 单词区 */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-6 py-4 text-center overflow-y-auto">
        {finished ? (
          <div className="space-y-4">
            <p className="text-2xl font-bold text-foreground">
              {total === 1 && passedCount === 1 ? '这个词已经过了' : '本轮刷完了'}
            </p>
            <p className="text-sm text-muted-foreground">
              共 {total} 个单词 · 每词 {dwell} 秒{passedCount > 0 ? ` · 过掉 ${passedCount} 个` : ''}
            </p>
            <button
              onClick={restart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-medium active-elevate-2"
            >
              <RotateCcw className="w-4 h-4" />
              再刷一遍
            </button>
          </div>
        ) : (
          <>
            {current?.image ? (
              <img
                src={current.image}
                alt={current.word}
                className="w-40 h-40 object-cover rounded-2xl shadow-lg mb-4 shrink-0"
                loading="lazy"
              />
            ) : null}
            <button
              onClick={() =>
                current &&
                speakWord(
                  current.word,
                  speechRate,
                  current.bookId === 'japanese' ? { lang: 'ja', reading: current.phonetic } : undefined,
                )
              }
              className="word-headline font-bold text-foreground active:opacity-60"
            >
              {current?.word}
            </button>
            <p className="mt-2 text-sm text-muted-foreground">{current?.phonetic}</p>
            <div className="mt-5 min-h-[4rem] w-full max-w-sm max-h-[26vh] overflow-y-auto">
              {showMeaning ? (
                <p className="text-base text-foreground/80 leading-relaxed">{current?.translation}</p>
              ) : (
                <button
                  onClick={() => setShowMeaning(true)}
                  className="text-sm text-muted-foreground/70 underline underline-offset-4"
                >
                  点击显示释义
                </button>
              )}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground/60">
              {playing ? `停留 ${dwell} 秒后自动下一个` : '已暂停'} · 剩余约 {remainMinutes} 分钟
              {speechRate > 1 ? ` · ${speechRate}× 语速` : ''}
            </p>
          </>
        )}
      </div>

      {/* 停留时长 */}
      <div className="px-4 shrink-0">
        <p className="text-xs text-muted-foreground mb-2">每词停留</p>
        <div className="flex items-stretch gap-1.5">
          {DWELL_OPTIONS.map((v) => (
            <button
              key={v}
              onClick={() => pickDwell(v)}
              className={`flex-1 min-w-0 h-9 px-0 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                dwell === v
                  ? 'bg-primary text-white'
                  : 'bg-muted text-muted-foreground active-elevate-2'
              }`}
            >
              {v} 秒
            </button>
          ))}
        </div>
        {dwell <= 1 && (
          <p className="mt-1.5 text-[10px] text-muted-foreground/60">1 秒档自动用 1.5 倍语速，避免尾音被切</p>
        )}
      </div>

      {/* 控制条 */}
      <div className="px-6 pt-4 pb-3 shrink-0">
        <div className="flex items-center justify-center gap-6">
          <button
            onClick={goPrev}
            disabled={index === 0}
            className="p-3 rounded-full bg-muted text-foreground disabled:opacity-30 active-elevate-2"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            onClick={() => (finished ? restart() : setPlaying((p) => !p))}
            className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center shadow-lg active-elevate-2"
          >
            {playing ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
          </button>
          <button
            onClick={goNext}
            className="p-3 rounded-full bg-muted text-foreground active-elevate-2"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
        {!finished && (
          isCurrentPassed ? (
            onUnpass ? (
              <button
                onClick={unpassCurrent}
                aria-label="取消已过"
                className="mt-3 w-full h-10 rounded-xl bg-muted text-muted-foreground border border-border/70 text-sm font-semibold flex items-center justify-center gap-1.5 active-elevate-2"
              >
                <Ban className="w-4 h-4" />
                <span className="line-through">过</span>
                <span className="text-[11px] font-normal opacity-70">点击取消</span>
              </button>
            ) : (
              <div className="mt-3 w-full h-10 rounded-xl bg-muted/60 text-muted-foreground/60 text-sm font-semibold flex items-center justify-center gap-1.5">
                <Ban className="w-4 h-4" />
                <span className="line-through">过</span>
              </div>
            )
          ) : (
            <button
              onClick={passCurrent}
              className="mt-3 w-full h-10 rounded-xl bg-success text-white text-sm font-semibold flex items-center justify-center gap-1.5 active-elevate-2"
            >
              <Check className="w-4 h-4" />
              会，直接过
            </button>
          )
        )}
        <button
          onClick={() => setShowMeaning((v) => !v)}
          className="mt-2 mx-auto block text-[11px] text-muted-foreground/70"
        >
          {showMeaning ? '隐藏释义' : '显示释义'}
        </button>
      </div>
    </div>,
    document.body,
  );
}
