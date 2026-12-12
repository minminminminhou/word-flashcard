import { useState, useRef, useMemo, useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Search, SearchX, Check, Shuffle, ArrowDown, ArrowUp, ChevronDown, Volume2, Star, Eye, EyeOff, Zap } from 'lucide-react';
import { useWordStore } from '@/hooks/useWordStore';
import type { IWord } from '@/data/wordPool';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import JapaneseLevelBar from '@/components/JapaneseLevelBar';
import ReviewCountSheet from '@/components/ReviewCountSheet';
import RapidReview from '@/components/RapidReview';
import { speakWord } from '@/lib/speak';
import { saveWordListContext } from '@/lib/wordListContext';
import { toast } from 'sonner';

type SortMode = 'asc' | 'desc' | 'shuffle';

const PAGE_SIZE = 80;

function getTitle(type: string): string {
  if (type === 'all') return '全部单词';
  if (type === 'unlearned') return '未学单词';
  if (type === 'passed') return '已掌握单词';
  if (type === 'bookmarked') return '收藏单词';
  if (type === 'wrong') return '错词本';
  if (type === 'due') return '今日待复习';
  if (type.startsWith('count-')) return `还需背 ${type.slice(6)} 次`;
  return '单词列表';
}

const SORT_LABELS: Record<SortMode, string> = {
  asc: '顺序',
  desc: '逆序',
  shuffle: '乱序',
};

export default function WordListPage() {
  const { bookId = '', type = 'all' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { getWordsByBook, setReviewCount, passWord, unpassWord } = useWordStore();
  const isJapanese = bookId === JP_BOOK_ID;
  const jpLevel = getJPLevel(useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel));

  const allBookWords = getWordsByBook(bookId);

  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>(
    () => ((location.state as { sortMode?: SortMode } | null)?.sortMode || 'asc'),
  );
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [rapidOpen, setRapidOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState<IWord | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [allExpanded, setAllExpanded] = useState(false);
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressStart = useRef<{ x: number; y: number } | null>(null);
  const shuffleCounter = useRef(0);
  const longPressFired = useRef(false);

  // 手机上 3800+ 条一次性渲染会明显卡顿，分批加载
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const filteredWords = useMemo(() => {
    let result: IWord[];
    if (type === 'all') {
      result = allBookWords;
    } else if (type === 'unlearned') {
      result = allBookWords.filter(
        (w) => w.status !== 'passed' && w.reviewCount === null && w.lastReview === null && w.nextReview === null,
      );
    } else if (type === 'passed') {
      result = allBookWords.filter((w) => w.status === 'passed');
    } else if (type === 'bookmarked') {
      result = allBookWords.filter((w) => w.bookmarked);
    } else if (type === 'wrong') {
      result = allBookWords.filter((w) => w.wrongCount > 0);
    } else if (type === 'due') {
      const now = Date.now();
      result = allBookWords.filter(
        (w) => w.status !== 'passed' && w.nextReview !== null && Date.parse(w.nextReview) <= now,
      );
    } else if (type.startsWith('count-')) {
      const n = parseInt(type.slice(6), 10);
      result = allBookWords.filter((w) => w.reviewCount === n && w.status !== 'passed');
    } else {
      result = allBookWords;
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.phonetic.toLowerCase().includes(q) ||
          w.translation.includes(search),
      );
    }
    return result;
  }, [allBookWords, type, search]);

  const sortedWords = useMemo(() => {
    const arr = [...filteredWords];
    // 英语按字母序；日语按假名读音（五十音顺序），纯假名词直接用词本身。
    // 源数据里片假名词的读音列有时是“(イ) pizza”这种词源，不能拿来排序。
    const jpKey = (w: IWord) => {
      const kanaOnly = /^[\u3040-\u30ffー〜～]+$/.test(w.word) && !/[\u4e00-\u9fff]/.test(w.word);
      const raw = kanaOnly ? w.word : (w.phonetic || w.word);
      return raw.replace(/^[〜～\s]+/, '').replace(/^[（(][^）)]*[）)]\s*/, '') || w.word;
    };
    const byWord = (a: IWord, b: IWord) =>
      isJapanese
        ? jpKey(a).localeCompare(jpKey(b), 'ja', { sensitivity: 'base' })
        : a.word.localeCompare(b.word, 'en', { sensitivity: 'base' });
    if (sortMode === 'asc') return arr.sort(byWord);
    if (sortMode === 'desc') return arr.sort(byWord).reverse();
    let seed = shuffleSeed || 1;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [filteredWords, sortMode, shuffleSeed, isJapanese]);

  const startLongPress = (word: IWord, x: number, y: number) => {
    longPressFired.current = false;
    pressStart.current = { x, y };
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    longPressTimer.current = setTimeout(() => {
      // 手指已移动（在滑动翻列表）就不算长按，不打开次数弹层
      if (!pressStart.current) return;
      longPressFired.current = true;
      setSelectedWord(word);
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

  // 滑动超过 8px 视为翻列表，取消长按
  const handlePressMove = (x: number, y: number) => {
    const start = pressStart.current;
    if (!start) return;
    if (Math.abs(x - start.x) > 8 || Math.abs(y - start.y) > 8) {
      cancelLongPress();
    }
  };

  const handleWordClick = (e: React.MouseEvent, word: IWord) => {
    e.stopPropagation();
    cancelLongPress();
    if (longPressFired.current) {
      longPressFired.current = false;
      return;
    }
    saveWordListContext(bookId, sortedWords.map((w) => w.id), type, sortMode);
    navigate(`/word/${bookId}/${word.id}?from=list`);
  };

  // 点击卡片其他区域：切换释义显隐
  const handleCardClick = (word: IWord) => {
    cancelLongPress();
    if (longPressFired.current) {
      longPressFired.current = false;
      return;
    }
    if (allExpanded) {
      setCollapsedIds((prev) => {
        const next = new Set(prev);
        if (next.has(word.id)) next.delete(word.id);
        else next.add(word.id);
        return next;
      });
      return;
    }
    setExpandedId((prev) => (prev === word.id ? null : word.id));
  };

  const toggleAllDefinitions = () => {
    setAllExpanded((prev) => !prev);
    setExpandedId(null);
    setCollapsedIds(new Set());
  };

  const isMeaningVisible = (word: IWord) =>
    allExpanded ? !collapsedIds.has(word.id) : expandedId === word.id;

  const handlePass = (e: React.MouseEvent, word: IWord) => {
    e.stopPropagation();
    passWord(word.id);
    toast.success(`「${word.word}」已标记为已学会`);
  };

  // 速刷页里点“过”：直接标记已学会，速刷队列继续往下走
  const handleRapidPass = (word: IWord) => {
    passWord(word.id);
    toast.success(`「${word.word}」已标记为已学会`);
  };

  // 速刷页里点斜杠“过”：撤销已掌握，回到未学
  const handleRapidUnpass = (word: IWord) => {
    unpassWord(word.id);
    toast.success(`「${word.word}」已取消过`);
  };

  const handleConfirm = (count: number) => {
    if (selectedWord) {
      setReviewCount(selectedWord.id, count);
      toast.success(`「${selectedWord.word}」还需背 ${count} 次`);
    }
  };

  const selectSort = (mode: SortMode) => {
    if (mode === 'shuffle') {
      shuffleCounter.current += 1;
      setShuffleSeed(shuffleCounter.current);
    }
    setSortMode(mode);
    setSortSheetOpen(false);
  };

  const sortIcon = () => {
    if (sortMode === 'asc') return <ArrowUp className="w-3.5 h-3.5" />;
    if (sortMode === 'desc') return <ArrowDown className="w-3.5 h-3.5" />;
    return <Shuffle className="w-3.5 h-3.5" />;
  };

  // 筛选/搜索/排序变化时回到第一批
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [type, search, sortMode, shuffleSeed, jpLevel.id]);

  // 滚到底部自动加载下一批
  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;
    if (visibleCount >= sortedWords.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, sortedWords.length));
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleCount, sortedWords.length]);

  return (
    <div className="min-h-screen">
      {/* 顶部 */}
      <div className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="flex items-center px-4 h-14">
          <button onClick={() => navigate(`/book/${bookId}`, { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="font-semibold text-base flex-1 text-center">
            {getTitle(type)}
            {isJapanese && <span className="ml-1 text-xs font-normal text-muted-foreground">· {jpLevel.short}</span>}
          </h1>
          <span className="text-xs text-muted-foreground w-9 text-right">{sortedWords.length}</span>
        </div>

        {isJapanese && (
          <div className="px-4 pb-2">
            <JapaneseLevelBar />
          </div>
        )}

        {/* 搜索 + 排序 */}
        <div className="px-4 pb-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              placeholder="搜索本列表单词"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setSortSheetOpen((v) => !v)}
              className="flex items-center gap-1 px-3 py-2 bg-muted rounded-xl text-xs font-medium hover-elevate active-elevate-2"
            >
              {sortIcon()}
              {SORT_LABELS[sortMode]}
              <ChevronDown className={`w-3 h-3 transition-transform ${sortSheetOpen ? 'rotate-180' : ''}`} />
            </button>
            {/* 下拉菜单 */}
            {sortSheetOpen && (
              <>
                {/* 点击空白关闭 */}
                <div className="fixed inset-0 z-40" onClick={() => setSortSheetOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-border rounded-xl shadow-lg overflow-hidden min-w-[120px] animate-in fade-in slide-in-from-top-1 duration-150">
                  {(['asc', 'desc', 'shuffle'] as SortMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => selectSort(mode)}
                      className={`w-full flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium hover:bg-muted transition-colors ${
                        sortMode === mode ? 'text-primary bg-primary/5' : 'text-foreground'
                      }`}
                    >
                      {mode === 'asc' && <ArrowUp className="w-3.5 h-3.5" />}
                      {mode === 'desc' && <ArrowDown className="w-3.5 h-3.5" />}
                      {mode === 'shuffle' && <Shuffle className="w-3.5 h-3.5" />}
                      {SORT_LABELS[mode]}
                      {sortMode === mode && <Check className="w-3.5 h-3.5 ml-auto" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 单词列表 */}
      <div className="px-4 pt-3 pb-24">
        {sortedWords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <SearchX className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">
              {search ? '未找到匹配的单词' : '该分类暂无单词'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedWords.slice(0, visibleCount).map((word) => (
              <div
                key={word.id}
                onClick={() => handleCardClick(word)}
                onMouseDown={(e) => startLongPress(word, e.clientX, e.clientY)}
                onMouseMove={(e) => handlePressMove(e.clientX, e.clientY)}
                onMouseUp={cancelLongPress}
                onMouseLeave={cancelLongPress}
                onTouchStart={(e) => startLongPress(word, e.touches[0].clientX, e.touches[0].clientY)}
                onTouchMove={(e) => handlePressMove(e.touches[0].clientX, e.touches[0].clientY)}
                onTouchEnd={cancelLongPress}
                onTouchCancel={cancelLongPress}
                className="bg-card rounded-xl border border-border p-3.5 cursor-pointer select-none hover-elevate active-elevate-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {/* 点击单词本身进入详情页 */}
                      <span
                        onClick={(e) => handleWordClick(e, word)}
                        className="font-semibold text-base text-foreground hover:text-primary transition-colors cursor-pointer"
                      >
                        {word.word}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">{word.phonetic}</span>
                      {word.bookmarked && <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakWord(
                            word.word,
                            1,
                            isJapanese ? { lang: 'ja', reading: word.phonetic } : undefined,
                          );
                        }}
                        className="p-0.5 text-muted-foreground hover:text-primary shrink-0"
                        aria-label="朗读"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      {/* 日语显示当前级别，不冒充真题高频/低频 */}
                      {isJapanese ? (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 text-white"
                          style={{ backgroundColor: jpLevel.color }}
                        >
                          {jpLevel.short}
                        </span>
                      ) : (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                          word.frequency === 'high' ? 'bg-red-500/15 text-red-500' :
                          word.frequency === 'mid' ? 'bg-amber-500/15 text-amber-600' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {word.frequency === 'high' ? '高频' : word.frequency === 'mid' ? '中频' : word.frequency === 'low' ? '低频' : '未考'}
                        </span>
                      )}
                      {word.status === 'passed' && (
                        <span className="text-[10px] bg-success/15 text-success px-1.5 py-0.5 rounded font-medium shrink-0 flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" />
                          过
                        </span>
                      )}
                      {word.status !== 'passed' && word.nextReview !== null &&
                        Date.parse(word.nextReview) <= Date.now() ? (
                        <span className="text-[10px] bg-primary/15 text-primary px-1.5 py-0.5 rounded font-medium shrink-0">
                          待复习
                        </span>
                      ) : word.reviewCount !== null && word.status !== 'passed' ? (
                        <span className="text-[10px] bg-accent/15 text-accent px-1.5 py-0.5 rounded font-medium shrink-0">
                          还需{word.reviewCount}次
                        </span>
                      ) : null}
                    </div>
                    {/* 释义：默认遮挡，点击卡片其他区域展开 */}
                    {isMeaningVisible(word) ? (
                      <p className="text-sm text-foreground/80 mt-1.5 leading-relaxed">{word.translation}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground/50 mt-1">查看释义</p>
                    )}
                  </div>
                  {/* 过按钮：没背过的词也可以直接过 */}
                  {word.status !== 'passed' && (
                    <button
                      onClick={(e) => handlePass(e, word)}
                      className="shrink-0 flex items-center gap-1 px-3 py-1.5 bg-accent/10 text-accent rounded-lg text-xs font-medium hover-elevate active-elevate-2"
                    >
                      <Check className="w-3 h-3" />
                      过
                    </button>
                  )}
                </div>
              </div>
            ))}
            {visibleCount < sortedWords.length && (
              <div ref={loadMoreRef} className="py-4 text-center">
                <button
                  onClick={() => setVisibleCount((c) => Math.min(c + PAGE_SIZE, sortedWords.length))}
                  className="px-4 py-2 rounded-lg bg-muted text-xs text-muted-foreground"
                >
                  已显示 {visibleCount} / {sortedWords.length}，点击加载更多
                </button>
              </div>
            )}
          </div>
        )}
        <p className="text-center text-xs text-muted-foreground/50 mt-4">
          点击卡片查看释义 · 点击单词进入详情 · 长按设置复习次数 · 右侧过按钮标记已学会
        </p>
      </div>

      {/* 悬浮按钮：速刷 / 一键展开收起全部释义 */}
      {createPortal(
        <div
          className="fixed right-4 z-40 flex flex-col items-end gap-2"
          style={{ bottom: 'calc(4.6rem + env(safe-area-inset-bottom))' }}
        >
          <button
            onClick={() => setRapidOpen(true)}
            disabled={sortedWords.length === 0}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-card border border-border text-foreground shadow-lg text-xs font-medium hover-elevate active-elevate-2 disabled:opacity-40"
          >
            <Zap className="w-3.5 h-3.5 text-primary" />
            速刷
          </button>
          <button
            onClick={toggleAllDefinitions}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-primary text-white shadow-lg text-xs font-medium hover-elevate active-elevate-2"
          >
            {allExpanded ? <EyeOff className="w-3.5 h-3.5 text-white" /> : <Eye className="w-3.5 h-3.5 text-white" />}
            {allExpanded ? '收起全部释义' : '展开全部释义'}
          </button>
        </div>,
        document.body,
      )}

      <RapidReview
        open={rapidOpen}
        onClose={() => setRapidOpen(false)}
        words={sortedWords}
        title={isJapanese ? `${getTitle(type)} · ${jpLevel.short}` : getTitle(type)}
        resumeKey={`${bookId}:${type}:${isJapanese ? jpLevel.id : 'en'}:${sortMode}:${sortMode === 'shuffle' ? shuffleSeed : ''}:${search}`}
        onPass={handleRapidPass}
        onUnpass={handleRapidUnpass}
      />

      <ReviewCountSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        word={selectedWord?.word ?? ''}
        currentCount={selectedWord?.reviewCount ?? null}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
