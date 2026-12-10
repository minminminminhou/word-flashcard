import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Pause, SkipBack, SkipForward, Zap, RotateCcw } from 'lucide-react';
import type { IWord } from '@/data/wordPool';
import { speakWord } from '@/lib/speak';

const DWELL_OPTIONS = [1, 1.5, 2, 3, 5];
const DWELL_KEY = 'rapidReviewDwell';

interface RapidReviewProps {
  open: boolean;
  onClose: () => void;
  words: IWord[];
  title: string;
}

/** 速刷：从列表第一个词顺序播到最后一个，每词停留时长可选，语速固定。 */
export default function RapidReview({ open, onClose, words, title }: RapidReviewProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showMeaning, setShowMeaning] = useState(true);
  const [dwell, setDwell] = useState<number>(() => {
    const saved = Number(localStorage.getItem(DWELL_KEY));
    return DWELL_OPTIONS.includes(saved) ? saved : 2;
  });
  const wakeLockRef = useRef<{ release?: () => Promise<void> } | null>(null);

  const total = words.length;
  const current = words[Math.min(index, Math.max(total - 1, 0))];

  // 打开时从头开始
  useEffect(() => {
    if (!open) return;
    setIndex(0);
    setFinished(false);
    setPlaying(true);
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

  // 逐步推进：播报当前词 → 停留 → 下一个
  useEffect(() => {
    if (!open || !playing) return;
    const word = words[index];
    if (!word) return;
    speakWord(word.word);
    const timer = window.setTimeout(() => {
      if (index + 1 >= total) {
        setPlaying(false);
        setFinished(true);
      } else {
        setIndex(index + 1);
      }
    }, Math.round(dwell * 1000));
    return () => window.clearTimeout(timer);
  }, [open, playing, index, dwell, words, total]);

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

  const restart = () => {
    setFinished(false);
    setIndex(0);
    setPlaying(true);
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
        <button onClick={onClose} className="p-2 -ml-2 rounded-lg hover-elevate active-elevate-2">
          <X className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-primary" />
            速刷 · {title}
          </p>
        </div>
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
            <p className="text-2xl font-bold text-foreground">本轮刷完了</p>
            <p className="text-sm text-muted-foreground">
              共 {total} 个单词 · 每词 {dwell} 秒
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
            <button
              onClick={() => speakWord(current?.word ?? '')}
              className="text-4xl font-bold text-foreground break-words leading-tight active:opacity-60"
            >
              {current?.word}
            </button>
            <p className="mt-2 text-sm text-muted-foreground">{current?.phonetic}</p>
            <div className="mt-6 min-h-[4.5rem] w-full max-w-sm max-h-[34vh] overflow-y-auto">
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
            <p className="mt-4 text-[11px] text-muted-foreground/60">
              {playing ? `停留 ${dwell} 秒后自动下一个` : '已暂停'} · 剩余约 {remainMinutes} 分钟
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
        <button
          onClick={() => setShowMeaning((v) => !v)}
          className="mt-3 mx-auto block text-[11px] text-muted-foreground/70"
        >
          {showMeaning ? '隐藏释义' : '显示释义'}
        </button>
      </div>
    </div>,
    document.body,
  );
}
