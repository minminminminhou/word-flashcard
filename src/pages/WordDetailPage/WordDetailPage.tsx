import { useMemo, useRef, useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Volume2, Minus, Plus, BookOpen, Quote, Lightbulb, X,
  SlidersHorizontal, Check, FileText, Puzzle, Star, StickyNote, ChevronRight,
} from 'lucide-react';
import SwipeCards from '@/components/SwipeCards';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, setJapaneseLevel } from '@/data/japaneseLevel';
import { useWordStore } from '@/hooks/useWordStore';
import { getRootAffix } from '@/data/rootAffix';
import { speakWord } from '@/lib/speak';
import { readWordListContext } from '@/lib/wordListContext';
import { lookupDict } from '@/lib/dictApi';
import { lookupGlossary } from '@/lib/glossary';
import { DICT_EXTRA_MEANINGS } from '@/data/dictExtraMeanings';
import { getCollocationMeaning } from '@/data/collocationMeanings';
import { cleanMeaningText, stripMeaningPos } from '@/data/meaningClean';
import type { IWord } from '@/data/wordPool';
import { KAOYAN_HIDDEN_WORDS } from '@/data/wordPool';
import { toast } from 'sonner';

type RelationEntry = IWord & { inBook: boolean };
type RelationFallback = { word: string; phonetic: string; translation: string };

const GUIDE_KEY = 'vocabulary-app:guide-shown';
const ITEM_H = 44; // 每个数字高度

const IMAGE_CAPTIONS: Record<string, string> = {
  apparent: '房间里的大象（the elephant in the room）＝ 显而易见',
  advertise: '路边的广告牌（billboard）＝ 做广告',
  disproportionately: '一大一小两只杯子＝不成比例',
};

// 词根不是摆着看的：这里给出“词根义 → 字面义 → 为什么落到这个中文释义”的桥。
// 只写真正能解释通的词，不硬编。
const WORD_STORIES: Record<string, string> = {
  abandon: 'a-（去、向）+ band（控制、命令）：把控制放掉、不再约束 → 丢弃、放弃',
  ability: 'able（能够）+ -ity（名词）：能做成事的状态 → 能力',
  absorb: 'ab-（离开）+ sorb（吸）：把东西吸走 → 吸收；把注意力吸进去 → 专注',
  abstract: 'abs-（离开）+ tract（拉）：从具体事物里拉出来 → 抽象的；摘要',
  abrupt: 'ab-（离开）+ rupt（断裂）：突然断开 → 突然的、唐突的',
  abuse: 'ab-（偏离）+ use（使用）：用偏了 → 滥用；虐待',
  accept: 'ac-（朝向）+ cept（拿）：朝自己这边拿过来 → 接受',
  access: 'ac-（朝向）+ cess（走）：走近 → 进入；通道、使用权',
  accompany: 'ac-（朝向）+ company（同伴）：作为同伴一起走 → 陪伴',
  accomplish: 'ac-（朝向）+ compl（填满）+ -ish（动词）：把事情填满做完 → 完成',
  account: 'ac-（朝向）+ count（计算）：把账算清楚 → 账户；解释、说明',
  accurate: 'ac-（朝向）+ cur（关心）+ -ate：对细节认真关心 → 准确的',
  achieve: 'a-（朝向）+ chieve（头、终点）：走到终点 → 实现、达到',
  acknowledge: 'ac-（朝向）+ knowledge（知道）：承认自己知道 → 承认、致谢',
  acquire: 'ac-（朝向）+ quire（寻求）：求到手 → 获得、习得',
  adapt: 'ad-（朝向）+ apt（适合）：朝适合的方向调 → 适应、改编',
  adequate: 'ad-（朝向）+ equ（相等）+ -ate：达到相等、够数 → 足够的',
  adjust: 'ad-（朝向）+ just（正确）：调到正确的位置 → 调整',
  admire: 'ad-（朝向）+ mir（惊奇）：对着某人惊叹 → 钦佩',
  adopt: 'ad-（朝向）+ opt（选择）：选过来 → 采用；收养',
  advance: 'ad-（朝向）+ vant（前）：往前 → 前进、提前',
  advantage: 'advant（前面）+ -age（名词）：占在前面的位置 → 优势',
  adventure: 'ad-（朝向）+ vent（来）+ -ure（名词）：迎面而来的事 → 冒险',
  adverse: 'ad-（朝向）+ vers（转）：转过来对着你 → 不利的、相反的',
  advertise: 'ad-（朝向）+ vert（转）+ -ise（动词）：把注意力转过来、让人看见 → 做广告',
  advocate: 'ad-（朝向）+ voc（声音）+ -ate：为某事发声 → 提倡；拥护者',
  affect: 'af-（朝向）+ fect（做）：对某人做点什么 → 影响',
  afford: 'af-（朝向）+ ford（拿出）：拿得出 → 负担得起',
  apparent: 'ap-（朝向）+ par（出现）+ -ent（形容词）：直接出现在眼前 → 明显的；表面上的',
  approach: 'ap-（朝向）+ proach（靠近）：朝目标靠近 → 接近；方法',
  appropriate: 'ap-（朝向）+ propri（自己的）+ -ate：变成自己的、对得上 → 合适的',
  approve: 'ap-（朝向）+ prove（证明）：证明可行 → 批准、赞成',
  arise: 'a-（朝向）+ rise（升起）：升起来 → 出现、产生',
  assess: 'as-（朝向）+ sess（坐）：坐在旁边定税 → 评估',
  assist: 'as-（朝向）+ sist（站）：站在旁边 → 帮助',
  assume: 'as-（朝向）+ sume（拿）：先拿过来当自己的 → 假定；承担',
  assure: 'as-（朝向）+ sure（确定）：使确定 → 保证',
  attach: 'at-（朝向）+ tach（钉）：钉上去 → 附上、连接',
  attain: 'at-（朝向）+ tain（拿）：拿到 → 达到',
  attempt: 'at-（朝向）+ tempt（试）：去试一试 → 尝试',
  attend: 'at-（朝向）+ tend（伸）：把注意力伸过去 → 出席；照料',
  attract: 'at-（朝向）+ tract（拉）：拉过来 → 吸引',
  authority: 'author（创造者）+ -ity（名词）：创造者/发起者的权力 → 权威',
  available: 'a-（朝向）+ vail（价值）+ -able（能…的）：有价值、能用 → 可获得的',
  avoid: 'a-（离开）+ void（空）：让开、使空 → 避开',
  aware: 'a-（朝向）+ ware（注意）：注意到 → 意识到的',
};

function examScopeLabel(bookId: string): string {
  if (bookId === 'cet4') return '四级';
  if (bookId === 'cet6') return '六级';
  if (bookId === 'kaoyan') return '考研';
  if (bookId === 'japanese') return 'JLPT';
  return '真题';
}

function relationLookupKeys(word: string): string[] {
  const w = word.trim().toLowerCase();
  const keys = [w];
  if (w.endsWith('ies')) keys.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) keys.push(w.slice(0, -2));
  if (w.endsWith('s')) keys.push(w.slice(0, -1));
  if (w.endsWith('ied')) keys.push(w.slice(0, -3) + 'y');
  if (w.endsWith('ed')) { keys.push(w.slice(0, -2)); keys.push(w.slice(0, -1)); }
  if (w.endsWith('ing')) { keys.push(w.slice(0, -3)); keys.push(w.slice(0, -3) + 'e'); }
  return keys;
}

export default function WordDetailPage() {
  const { bookId = '', wordId = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { getWordsByBook, getAllWords, adjustReviewCount, setReviewCount, unpassWord, toggleBookmark, setNote } = useWordStore();

  const book = BOOKS.find((b) => b.id === bookId);
  const allWords = useMemo(() => getWordsByBook(bookId), [getWordsByBook, bookId]);
  const globalWords = useMemo(() => getAllWords(), [getAllWords]);

  const relationLookup = useMemo(() => {
    const map = new Map<string, RelationEntry>();
    for (const w of globalWords) {
      const key = w.word.trim().toLowerCase();
      if (!map.has(key)) map.set(key, { ...w, inBook: true });
    }
    // 被“入门词”过滤掉的词仍要能作为关系词给中文释义，只是不给“查看详情”
    for (const w of KAOYAN_HIDDEN_WORDS) {
      const key = w.word.trim().toLowerCase();
      if (!map.has(key)) map.set(key, { ...w, inBook: false });
    }
    return map;
  }, [globalWords]);

  const [relationWord, setRelationWord] = useState<string | null>(null);
  const [relationAnchor, setRelationAnchor] = useState<{
    x: number;
    top: number;
    bottom: number;
    above: boolean;
  } | null>(null);
  const [relationFallback, setRelationFallback] = useState<RelationFallback | null>(null);
  const [relationFallbackSource, setRelationFallbackSource] = useState<'glossary' | 'network' | null>(null);
  const [relationLoading, setRelationLoading] = useState(false);
  const relationRequestRef = useRef(0);
  const [examIndex, setExamIndex] = useState(0);
  const [dictMeanings, setDictMeanings] = useState<string[]>([]);
  const [expandedCollocation, setExpandedCollocation] = useState<string | null>(null);

  useEffect(() => {
    setExamIndex(0);
    setExpandedCollocation(null);
    setRelationWord(null);
    setRelationAnchor(null);
    setRelationFallback(null);
    setRelationLoading(false);
    relationRequestRef.current += 1;
  }, [wordId]);
  const relationEntry = relationWord
    ? relationLookupKeys(relationWord)
        .map((key) => relationLookup.get(key))
        .find(Boolean) ?? null
    : null;

  const openRelation = (word: string, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const estimatedHeight = 300;
    setRelationWord(word);
    setRelationAnchor({
      x: rect.left + rect.width / 2,
      top: rect.top,
      bottom: rect.bottom,
      // 下半屏的词往上弹，避免小方片被视口底边截断
      above: rect.bottom + estimatedHeight > window.innerHeight && rect.top > estimatedHeight,
    });
    setRelationFallback(null);
    setRelationFallbackSource(null);
    setRelationLoading(false);

    const requestId = ++relationRequestRef.current;
    const hasLocal = relationLookupKeys(word).some((key) => relationLookup.has(key));
    if (hasLocal) return;

    // 词书外但有内置离线释义：直接显示，不再等网络
    const glossary = lookupGlossary(word);
    if (glossary) {
      setRelationFallback({ word, phonetic: '', translation: glossary });
      setRelationFallbackSource('glossary');
      return;
    }

    // 两条本地路径都没有时才走词典兜底；APK 内用原生 HTTP，网页版走本地代理
    setRelationLoading(true);
    lookupDict(word)
      .then((data) => {
        if (requestId !== relationRequestRef.current) return;
        if (data?.translation) {
          setRelationFallback({
            word: data.word || word,
            phonetic: data.phonetic || '',
            translation: data.translation,
          });
          setRelationFallbackSource('network');
        }
      })
      .catch(() => {})
      .finally(() => {
        if (requestId === relationRequestRef.current) setRelationLoading(false);
      });
  };

  const closeRelation = () => {
    relationRequestRef.current += 1;
    setRelationWord(null);
    setRelationAnchor(null);
    setRelationFallback(null);
    setRelationFallbackSource(null);
    setRelationLoading(false);
  };


  // 从单词列表 / 本轮学习队列点进来时，沿用当时的顺序（含乱序）；其他入口仍用词书顺序。
  const fromParam = new URLSearchParams(location.search).get('from');
  const fromList = fromParam === 'list' || fromParam === 'learn';
  const returnTo = new URLSearchParams(location.search).get('returnTo');
  const listContext = useMemo(
    () => (fromList ? readWordListContext(bookId, wordId) : null),
    [fromList, bookId, wordId]
  );

  const activeWords = useMemo(() => {
    if (!listContext) return allWords;
    const byId = new Map(allWords.map((w) => [w.id, w]));
    const ordered = listContext.ids
      .map((id) => byId.get(id))
      .filter((w): w is IWord => Boolean(w));
    return ordered.length > 0 ? ordered : allWords;
  }, [allWords, listContext]);

  useEffect(() => {
    if (bookId !== JP_BOOK_ID) return;
    const level = wordId.split('-')[1];
    if (level && level !== getJapaneseLevel()) setJapaneseLevel(level);
  }, [bookId, wordId]);

  const currentIndex = activeWords.findIndex((w) => w.id === wordId);
  // 从全局搜索点进其他级别的日语词时，先显示该词，同时把级别切过去；
  // 否则词书仍停在旧级别，会误报“单词不存在”。
  const fallbackCurrent =
    bookId === JP_BOOK_ID ? globalWords.find((w) => w.id === wordId) : undefined;
  const current = activeWords[currentIndex] ?? fallbackCurrent;
  const currentWordKey = current?.word || '';
  const currentCollocations = current
    ? current.collocations.filter((c) => getCollocationMeaning(current.word, c))
    : [];

  useEffect(() => {
    if (!currentWordKey) {
      setDictMeanings([]);
      return;
    }
    let cancelled = false;
    const bundled = DICT_EXTRA_MEANINGS[currentWordKey.toLowerCase()] || '';
    const bundledParts = cleanMeaningText(bundled)
      .split(/[；;]/)
      .map((s) => cleanDictMeaning(s))
      .filter(Boolean);
    setDictMeanings(bundledParts);
    // 本地没有预置的完整释义时才联网，避免每次打开词都请求词典。
    if (bundledParts.length > 0) return;
    lookupDict(currentWordKey)
      .then((data) => {
        if (cancelled || !data?.translation) return;
        const parts = cleanMeaningText(cleanDictMeaning(String(data.translation)))
          .split(/[；;]/)
          .map((s) => cleanDictMeaning(s))
          .filter(Boolean);
        setDictMeanings(parts);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentWordKey]);
  const reviewCountForWheel = current?.reviewCount ?? 0;
  const canDecrease = reviewCountForWheel > 0;
  // 最多只能减掉当前剩余次数，减到 0 就等于“过”
  const maxDecrease = reviewCountForWheel;
  const minDelta = canDecrease ? -maxDecrease : 1;
  const maxDelta = 10;
  // 轮盘范围保持以 0 为中心，负向最多到当前剩余次数
  const wheelMaxAbs = Math.max(10, reviewCountForWheel);
  const wheelNumbers = useMemo(
    () => Array.from({ length: wheelMaxAbs * 2 + 1 }, (_, i) => i - wheelMaxAbs),
    [wheelMaxAbs]
  );

  // wheelMode: false=按钮模式, true=轮盘模式
  const [wheelMode, setWheelMode] = useState(false);
  // 轮盘像素偏移
  const [offset, setOffset] = useState(0);
  // 是否正在拖拽
  const [dragging, setDragging] = useState(false);
  const [showGuide, setShowGuide] = useState(() => {
    try {
      if (!localStorage.getItem(GUIDE_KEY)) {
        localStorage.setItem(GUIDE_KEY, '1');
        return true;
      }
    } catch {
      // 静默
    }
    return false;
  });

  const dragStartY = useRef(0);
  const dragStartOffset = useRef(0);
  const offsetRef = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 换词（含从近义词方片里点进详情）一律回到页面顶部，不继承上一个词的滚动位置。
  // 页面是 min-h-screen 布局，实际滚动发生在 window 上，内层容器也可能滚，所以两处都归零。
  useLayoutEffect(() => {
    const reset = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };
    reset();
    const raf = requestAnimationFrame(reset);
    const timer = setTimeout(reset, 80);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [wordId]);

  const setWheelOffset = (value: number) => {
    offsetRef.current = value;
    setOffset(value);
  };

  // 左右滑动切换单词
  const swipeStartX = useRef(0);
  const swipeStartY = useRef(0);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [swiping, setSwiping] = useState(false);

  const detailSuffix = location.search || '';

  // 层级返回：回到来源页就替换当前历史，不在详情/来源之间反复堆叠
  const goBack = () => {
    if (returnTo) {
      navigate(decodeURIComponent(returnTo), { replace: true });
      return;
    }
    if (fromList && listContext) {
      navigate(`/book/${bookId}/list/${listContext.type}`, { replace: true, state: { sortMode: listContext.sortMode } });
      return;
    }
    navigate(`/book/${bookId}`, { replace: true });
  };

  const goToPrevWord = () => {
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : activeWords.length - 1;
    navigate(`/word/${bookId}/${activeWords[prevIndex].id}${detailSuffix}`, { replace: true });
  };

  const goToNextWord = () => {
    const nextIndex = currentIndex < activeWords.length - 1 ? currentIndex + 1 : 0;
    navigate(`/word/${bookId}/${activeWords[nextIndex].id}${detailSuffix}`, { replace: true });
  };

  const onSwipeStart = (clientX: number, clientY: number) => {
    if (wheelMode) return; // 轮盘模式下不触发左右滑动
    swipeStartX.current = clientX;
    swipeStartY.current = clientY;
    setSwiping(true);
  };

  const onSwipeMove = (clientX: number, clientY: number) => {
    if (!swiping || wheelMode) return;
    const dx = clientX - swipeStartX.current;
    const dy = clientY - swipeStartY.current;
    // 只在水平滑动大于垂直滑动时才响应
    if (Math.abs(dx) > Math.abs(dy)) {
      setSwipeOffset(dx);
    }
  };

  const onSwipeEnd = () => {
    if (!swiping) return;
    setSwiping(false);
    const threshold = 80;
    if (swipeOffset > threshold) {
      goToPrevWord();
    } else if (swipeOffset < -threshold) {
      goToNextWord();
    }
    setSwipeOffset(0);
  };

  // 当前选中数字（基于偏移计算）
  const selectedNumber = useMemo(() => {
    const n = Math.round(-offset / ITEM_H);
    return Math.max(minDelta, Math.min(maxDelta, n));
  }, [offset, minDelta]);

  // 选择 0，或把剩余次数刚好减到 0，都等于“过”
  const passSelection =
    selectedNumber === 0 ||
    (canDecrease && reviewCountForWheel + selectedNumber <= 0);

  const handlePronounce = () => {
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

  // 执行次数变化并跳下一个单词
  const executeAndNext = useCallback(
    (delta: number) => {
      if (!current) return;
      if (delta < 0 && !canDecrease) {
        toast.error('还没背过的单词不提供减少次数');
        return;
      }
      const nextId =
        currentIndex >= 0 && currentIndex < activeWords.length - 1
          ? activeWords[currentIndex + 1].id
          : null;

      const maxReduce = current.reviewCount ?? 0;
      const appliedDelta = delta < 0 ? Math.max(delta, -maxReduce) : delta;
      const remaining = (current.reviewCount ?? 0) + appliedDelta;
      const willPass =
        appliedDelta === 0 ||
        (current.reviewCount !== null && remaining <= 0);

      if (appliedDelta === 0) {
        setReviewCount(current.id, 0);
      } else {
        adjustReviewCount(current.id, appliedDelta);
      }

      toast.success(
        willPass
          ? `「${current.word}」已标记为已学会`
          : `「${current.word}」复习次数 ${appliedDelta > 0 ? '+' : ''}${appliedDelta}，还需背 ${remaining} 次`
      );

      if (nextId) {
        navigate(`/word/${bookId}/${nextId}${detailSuffix}`, { replace: true });
      } else {
        goBack();
      }
    },
    [current, currentIndex, activeWords, bookId, navigate, setReviewCount, adjustReviewCount, canDecrease, detailSuffix, goBack]
  );

  // 按钮模式操作
  const handleButtonAction = (delta: number) => {
    executeAndNext(delta);
  };

  // 撤销“过”：从已掌握退回未学，不跳走，方便当场看到状态变化
  const handleUnpass = () => {
    if (!current) return;
    unpassWord(current.id);
    toast.success(`「${current.word}」已撤销，回到未学`);
  };

  // 进入轮盘模式
  const enterWheelMode = () => {
    setWheelOffset(-(canDecrease ? 0 : 1) * ITEM_H);
    setWheelMode(true);
  };

  // 取消轮盘模式
  const cancelWheelMode = () => {
    setWheelOffset(0);
    setWheelMode(false);
  };

  // 确定轮盘选择（用 ref 取当前偏移，避免拖拽后 state 滞后）
  const confirmWheel = () => {
    const n = Math.max(minDelta, Math.min(maxDelta, Math.round(-offsetRef.current / ITEM_H)));
    executeAndNext(n);
  };

  // 拖拽开始
  const handleDragStart = (clientY: number) => {
    setDragging(true);
    dragStartY.current = clientY;
    dragStartOffset.current = offset;
  };

  // 拖拽移动
  const handleDragMove = (clientY: number) => {
    if (!dragging) return;
    const dy = clientY - dragStartY.current;
    let next = dragStartOffset.current + dy;
    const maxOffset = -minDelta * ITEM_H;
    const minOffset = -maxDelta * ITEM_H;
    next = Math.max(minOffset, Math.min(maxOffset, next));
    setWheelOffset(next);
  };

  // 拖拽结束：只 snap，不自动执行
  const handleDragEnd = () => {
    if (!dragging) return;
    setDragging(false);
    const n = Math.max(minDelta, Math.min(maxDelta, Math.round(-offsetRef.current / ITEM_H)));
    setWheelOffset(-n * ITEM_H);
  };

  // Touch 事件
  const onTouchStart = (e: React.TouchEvent) => {
    handleDragStart(e.touches[0].clientY);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    handleDragMove(e.touches[0].clientY);
  };
  const onTouchEnd = () => handleDragEnd();

  // Mouse 事件
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleDragStart(e.clientY);
  };

  useEffect(() => {
    if (!wheelMode) return;
    const onMouseMove = (e: MouseEvent) => handleDragMove(e.clientY);
    const onMouseUp = () => handleDragEnd();
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wheelMode, dragging, offset, selectedNumber]);

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        词书不存在
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-muted-foreground mb-4">单词不存在</p>
        <button
          onClick={goBack}
          className="px-6 py-2.5 rounded-xl bg-primary text-white font-medium hover-elevate active-elevate-2"
        >
          返回上一级
        </button>
      </div>
    );
  }

  const currentCount = current.reviewCount ?? 0;
  const localMeaningTokens = new Set(
    current.translation
      .split(/[；;]/)
      .flatMap((line) => line.split(/[，,、]/))
      .map(normalizeMeaning)
      .filter(Boolean),
  );
  const extraDictMeanings = dictMeanings
    .map((meaning) => {
      const pos = meaning.match(/^(?:n|v|vt|vi|adj|adv|prep|conj|pron|num|art|aux|int|abbr)\.\s*/i)?.[0] || '';
      const kept = meaning
        .split(/[，,、]/)
        .map((token) => stripMeaningPos(token))
        .filter((token) => {
          const key = normalizeMeaning(token);
          if (!key || localMeaningTokens.has(key)) return false;
          localMeaningTokens.add(key);
          return true;
        });
      return kept.length > 0 ? `${pos}${kept.join('，')}` : '';
    })
    .filter(Boolean);
  // 真题数据：只要统计到出现次数就显示；没有可靠译文的例句单独说明
  const hasExamData = current.examCount > 0;
  const sortedExamExamples = [...current.examExamples].sort((a, b) => {
    const year = (s?: string) => Number((s || '').match(/(20\d{2})/)?.[1] || 0);
    return year(b.source) - year(a.source);
  });
  const currentPath = `${location.pathname}${location.search}`;
  const openRelationDetail = () => {
    if (relationEntry?.inBook) {
      navigate(`/word/${relationEntry.bookId}/${relationEntry.id}?from=relation&returnTo=${encodeURIComponent(currentPath)}`);
    } else {
      const externalWord = relationEntry?.word || relationFallback?.word || relationWord;
      if (!externalWord) return;
      navigate(`/word/extra/${encodeURIComponent(externalWord)}?from=relation&returnTo=${encodeURIComponent(currentPath)}`);
    }
    closeRelation();
  };
  const relationPopoverWidth = Math.min(304, window.innerWidth - 24);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 学习建议引导弹窗（仅首次） */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-6">
          <div className="bg-card rounded-2xl p-6 max-w-sm w-full relative">
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-3 right-3 p-1 rounded-full hover:bg-muted"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-5 h-5 text-accent" />
              <h3 className="font-semibold text-foreground">学习建议</h3>
            </div>
            <div className="space-y-2 text-sm text-foreground/80">
              <p>1. 先看单词和音标，在脑中回忆释义</p>
              <p>2. 点击发音图标可听发音（优先在线词典音频，失败自动退回系统语音）</p>
              <p>3. 没背过的词没有 <strong>-1</strong>，可以直接「过」，也可以用 <strong>+1</strong> 或自定义增加次数</p>
              <p>4. 点击「自定义」可上下拖拽；没背过的词可选 +1~+10，已给过次数的词最多减到当前剩余次数，减到 0 就是「过」</p>
              <p>5. 拖拽停下后可再次滑动调整，点击「确定」才执行</p>
              <p>6. 设为0表示"过"，即已学会；只有已给过次数的词才提供减少次数</p>
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full mt-4 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover-elevate active-elevate-2"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <button
          onClick={goBack}
          className="p-2 -ml-2 hover-elevate rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} / {activeWords.length}
        </span>
        <button
          onClick={() => {
            const next = !current.bookmarked;
            toggleBookmark(current.id);
            toast.success(next ? '已加入收藏' : '已取消收藏');
          }}
          className="p-2 -mr-2 rounded-lg hover-elevate"
          aria-label="收藏"
        >
          <Star className={`w-5 h-5 ${current.bookmarked ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground'}`} />
        </button>
      </div>

      {/* 单词主体 */}
      <div
        ref={scrollRef}
        className="flex-1 min-w-0 w-full px-5 py-4 overflow-y-auto overflow-x-hidden touch-pan-y"
        style={{
          transform: swiping ? `translateX(${swipeOffset}px)` : 'none',
          transition: swiping ? 'none' : 'transform 0.2s ease-out',
        }}
        onTouchStart={(e) => onSwipeStart(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => onSwipeMove(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={onSwipeEnd}
        onMouseDown={(e) => {
          if (e.button === 0) onSwipeStart(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => {
          if (swiping) onSwipeMove(e.clientX, e.clientY);
        }}
        onMouseUp={onSwipeEnd}
        onMouseLeave={onSwipeEnd}
      >
        {/* 单词头部卡片 */}
        <div className="bg-card rounded-2xl border border-border p-6 text-center">
          {/* 单词配图 */}
          {current.image ? (
            <div className="mb-4 flex flex-col items-center">
              <img
                src={current.image}
                alt={current.word}
                className="w-48 h-48 object-cover rounded-xl shadow-lg"
              />
              {IMAGE_CAPTIONS[current.word.toLowerCase()] && (
                <p className="text-[11px] text-muted-foreground mt-1.5">
                  {IMAGE_CAPTIONS[current.word.toLowerCase()]}
                </p>
              )}
            </div>
          ) : null}
          <h1 className="word-headline font-bold text-foreground">{current.word}</h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className="text-muted-foreground text-sm">{current.phonetic}</span>
            <button onClick={handlePronounce} className="p-1.5 rounded-full hover:bg-muted">
              <Volume2 className="w-4 h-4 text-primary" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            {/* 频率标签：日语改成当前级别，不冒充真题高频/低频 */}
            {current.bookId === JP_BOOK_ID ? (
              <>
                <span
                  className="inline-flex items-center text-xs px-3 py-1 rounded-full font-medium text-white"
                  style={{ backgroundColor: getJPLevel(current.id.split('-')[1]).color }}
                >
                  {getJPLevel(current.id.split('-')[1]).name}
                </span>
                {current.examCount > 0 && (
                  <span className="inline-flex items-center text-xs px-3 py-1 rounded-full font-medium bg-muted text-muted-foreground">
                    JLPT 真题 {current.examCount} 套
                  </span>
                )}
              </>
            ) : (
              <span className={`inline-flex items-center text-xs px-3 py-1 rounded-full font-medium ${
                current.frequency === 'high' ? 'bg-red-500/15 text-red-500' :
                current.frequency === 'mid' ? 'bg-amber-500/15 text-amber-600' :
                'bg-muted text-muted-foreground'
              }`}>
                {current.frequency === 'high' ? '高频词' : current.frequency === 'mid' ? '中频词' : current.frequency === 'low' ? '低频词' : '未考'}
                {current.examCount > 0 && ` · ${examScopeLabel(current.bookId)}真题${current.examCount}次`}
              </span>
            )}
            {current.status === 'passed' ? (
              <span className="inline-flex items-center gap-1 text-xs bg-success/15 text-success px-3 py-1 rounded-full font-medium">
                过
                <Check className="w-3 h-3" />
              </span>
            ) : currentCount > 0 ? (
              <span className="inline-block text-xs bg-accent/15 text-accent px-3 py-1 rounded-full font-medium">
                还需背 {currentCount} 次
              </span>
            ) : current.lastReview ? (
              <span className="inline-block text-xs bg-info/15 text-info px-3 py-1 rounded-full font-medium">
                复习中
              </span>
            ) : (
              <span className="inline-block text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full">
                未分类
              </span>
            )}
            {current.status !== 'passed' && current.nextReview && (
              <span className="inline-block text-xs bg-info/15 text-info px-3 py-1 rounded-full font-medium">
                下次复习 {new Date(current.nextReview).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}
              </span>
            )}
            {current.wrongCount > 0 && (
              <span className="inline-block text-xs bg-destructive/10 text-destructive px-3 py-1 rounded-full font-medium">
                错过 {current.wrongCount} 次
              </span>
            )}
          </div>
        </div>

        {/* 释义：真题译文里出现过的义项加粗，并在右下角标出现次数 */}
        <Section icon={<BookOpen className="w-4 h-4" />} title="释义">
          <div className="space-y-1.5">
            {current.translation.split(/[；;]/).filter(Boolean).map((meaning, i) => {
              const clean = meaning.trim();
              const freq = current.meaningFrequencies?.[clean];
              const isExamMeaning = Boolean(freq && freq > 0);
              return (
                <p
                  key={i}
                  className={`text-base leading-relaxed ${isExamMeaning ? 'font-semibold text-foreground' : 'text-foreground/80'}`}
                >
                  {clean}
                  {isExamMeaning && (
                    <span className="ml-0.5 text-[10px] font-medium text-info align-sub">{freq}</span>
                  )}
                </p>
              );
            })}
          </div>
          {Object.values(current.meaningFrequencies || {}).some((n) => n > 0) && (
            <p className="text-[10px] text-muted-foreground mt-2.5">加粗义项在近十年真题译文中出现过，右下角数字为出现次数</p>
          )}
          {extraDictMeanings.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-[10px] text-muted-foreground mb-1.5">词典补充释义</p>
              {extraDictMeanings.slice(0, 12).map((meaning, i) => (
                <p key={i} className="text-sm text-foreground/70 leading-relaxed">{meaning}</p>
              ))}
            </div>
          )}
        </Section>

        {/* 词根词缀：只显示人工核验过的构词 */}
        {getRootAffix(current.word).length > 0 && (
          <Section icon={<Puzzle className="w-4 h-4" />} title="词根词缀">
            <div className="space-y-3">
              {getRootAffix(current.word).map((ra, i) => (
                <div key={i} className="bg-muted/50 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-primary">{ra.root}</span>
                    <span className="text-xs text-muted-foreground">{ra.meaning}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ra.examples.map((ex, j) => (
                      <span
                        key={j}
                        className="text-xs bg-card border border-border px-2 py-0.5 rounded-md text-foreground/80"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* 记忆提示：App 自动生成，不需要用户自己写 */}
        <Section icon={<Lightbulb className="w-4 h-4" />} title="记忆提示">
          <p className="text-sm text-foreground/85 leading-relaxed break-words whitespace-normal">
            {buildMemoryTip(current.word, getRootAffix(current.word), current.example, current.translation)}
          </p>
        </Section>

        {/* 形近词 */}
        {current.nearWords && current.nearWords.length > 0 && (
          <Section icon={<Star className="w-4 h-4" />} title="形近词（拼写相近，别记混）">
            <div className="flex flex-wrap gap-1.5">
              {current.nearWords.map((nw) => (
                <button
                  key={nw}
                  onClick={(e) => openRelation(nw, e.currentTarget)}
                  className="inline-flex items-center gap-0.5 text-xs bg-card border border-border px-2 py-1 rounded-md text-foreground/80 hover-elevate active-elevate-2"
                >
                  {nw}
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* 近义词 / 反义词 */}
        {(current.synonyms.length > 0 || current.antonyms.length > 0) && (
          <Section icon={<BookOpen className="w-4 h-4" />} title="近义词 / 反义词">
            <div className="space-y-2">
              {current.synonyms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground shrink-0">近义</span>
                  {current.synonyms.map((w) => (
                    <button
                      key={w}
                      onClick={(e) => openRelation(w, e.currentTarget)}
                      className="inline-flex items-center gap-0.5 text-xs bg-primary/10 text-primary px-2 py-1 rounded-md hover-elevate active-elevate-2"
                    >
                      {w}
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
              {current.antonyms.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground shrink-0">反义</span>
                  {current.antonyms.map((w) => (
                    <button
                      key={w}
                      onClick={(e) => openRelation(w, e.currentTarget)}
                      className="inline-flex items-center gap-0.5 text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-md hover-elevate active-elevate-2"
                    >
                      {w}
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Section>
        )}

        {/* 真题常见搭配 */}
        {currentCollocations.length > 0 && (
          <Section icon={<Quote className="w-4 h-4" />} title="真题常见搭配">
            <div className="flex flex-wrap gap-1.5">
              {currentCollocations.map((c) => {
                const open = expandedCollocation === c;
                return (
                  <button
                    type="button"
                    key={c}
                    aria-expanded={open}
                    onClick={() => setExpandedCollocation(open ? null : c)}
                    className={`inline-flex items-center gap-0.5 text-xs border px-2 py-1 rounded-md max-w-full hover-elevate active-elevate-2 ${
                      open
                        ? 'bg-primary/10 text-primary border-primary/30'
                        : 'bg-card border-border text-foreground/80'
                    }`}
                  >
                    {c}
                    <ChevronRight className={`w-3 h-3 transition-transform ${open ? 'rotate-90' : ''}`} />
                  </button>
                );
              })}
            </div>
            {expandedCollocation && (
              <div className="mt-2 rounded-lg bg-muted/50 px-3 py-2 text-xs leading-relaxed text-foreground/80 break-words">
                <span className="text-muted-foreground">释义：</span>
                {getCollocationMeaning(current.word, expandedCollocation)}
              </div>
            )}
          </Section>
        )}

        {/* 例句 */}
        {current.example && (
          <Section icon={<Quote className="w-4 h-4" />} title="例句">
            <p className="text-sm text-foreground/85 italic leading-relaxed">
              "{current.example}"
            </p>
            <p className="text-xs text-muted-foreground mt-2">{current.exampleTranslation}</p>
          </Section>
        )}

        {/* 真题记录（只统计可定位的真题原文，没找到的不虚构） */}
        {(hasExamData || current.bookId === 'kaoyan') && (
          <Section
            icon={<FileText className="w-4 h-4" />}
            title={current.bookId === 'kaoyan'
              ? `真题记录（2016—2026 考研英语 ${current.examCount} 次）`
              : current.bookId === JP_BOOK_ID
                ? `真题记录（JLPT ${getJPLevel(current.id.split('-')[1]).short} 真题 ${current.examCount} 套）`
                : `真题记录（近十年${examScopeLabel(current.bookId)}阅读 ${current.examCount} 次）`}
          >
            {sortedExamExamples.length > 0 ? (
              sortedExamExamples.length > 1 ? (
                <SwipeCards
                  index={examIndex}
                  count={sortedExamExamples.length}
                  onIndexChange={setExamIndex}
                  previewBehind={false}
                  hint={(i, n) => `左右滑动看 ${i + 1} / ${n}`}
                >
                  {sortedExamExamples.map((ex, i) => (
                    <div key={i} className="h-full bg-muted/45 rounded-xl p-3.5 border border-border/60">
                      <ExamExampleCard ex={ex} hideMissingTranslation={current.bookId === JP_BOOK_ID} />
                    </div>
                  ))}
                </SwipeCards>
              ) : (
                <div className="bg-muted/30 rounded-xl p-3.5 border border-border/60">
                  <ExamExampleCard ex={sortedExamExamples[0]} hideMissingTranslation={current.bookId === JP_BOOK_ID} />
                </div>
              )
            ) : (
              <p className="text-xs text-muted-foreground leading-relaxed">
                暂无真题例句。
              </p>
            )}
          </Section>
        )}

        {/* 我的笔记 */}
        <Section icon={<StickyNote className="w-4 h-4" />} title="我的笔记">
          <NoteEditor
            key={current.id}
            initial={current.note}
            onSave={(text) => {
              setNote(current.id, text);
              toast.success('笔记已保存');
            }}
          />
        </Section>

        <div className="h-2" />
      </div>

      {/* 关系词释义小方片：贴着被点的词弹出，不把用户拉到页面底部 */}
      {relationWord && relationAnchor && createPortal(
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/25" onClick={closeRelation} />
          <div
            className="fixed z-50 bg-card border border-border rounded-2xl shadow-2xl p-4"
            style={{
              left: Math.min(
                Math.max(relationAnchor.x, relationPopoverWidth / 2 + 12),
                window.innerWidth - relationPopoverWidth / 2 - 12,
              ),
              top: relationAnchor.above ? relationAnchor.top - 10 : relationAnchor.bottom + 10,
              transform: relationAnchor.above ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
              width: relationPopoverWidth,
              maxHeight: 300,
              overflowY: 'auto',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <button onClick={openRelationDetail} className="text-left flex-1 min-w-0" disabled={!relationEntry && !relationFallback}>
                <span className="flex items-center gap-1">
                  <span className="text-lg font-semibold text-foreground truncate">{relationEntry?.word || relationFallback?.word || relationWord}</span>
                  {(relationEntry || relationFallback) && <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />}
                </span>
                {(relationEntry?.phonetic || relationFallback?.phonetic) && (
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    {relationEntry?.phonetic || relationFallback?.phonetic}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-1 shrink-0">
                {(relationEntry || relationFallback) && (
                  <button
                    onClick={() =>
                      speakWord(
                        relationEntry?.word || relationFallback?.word || relationWord || '',
                        1,
                        current?.bookId === 'japanese'
                          ? { lang: 'ja', reading: relationEntry?.phonetic || relationFallback?.phonetic }
                          : undefined,
                      )
                    }
                    className="p-1.5 rounded-full bg-muted hover-elevate"
                    title="朗读"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-primary" />
                  </button>
                )}
                <button onClick={closeRelation} className="p-1.5 rounded-full bg-muted hover-elevate">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            </div>

            {relationEntry ? (
              <>
                <p className="text-sm text-foreground/85 leading-relaxed mt-2">
                  {relationEntry.translation}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {relationEntry.examCount > 0 && (
                    <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded">
                      {examScopeLabel(relationEntry.bookId)}真题 {relationEntry.examCount} {relationEntry.bookId === 'japanese' ? '套' : '次'}
                    </span>
                  )}
                  {relationEntry.status === 'passed' && (
                    <span className="text-[10px] bg-success/15 text-success px-2 py-0.5 rounded">已过</span>
                  )}
                  {!relationEntry.inBook && (
                    <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded">词书外</span>
                  )}
                </div>
                <button
                  onClick={openRelationDetail}
                  className="w-full mt-3 py-2 rounded-lg bg-primary text-white text-xs font-medium hover-elevate active-elevate-2"
                >
                  查看「{relationEntry.word}」详情
                </button>
              </>
            ) : relationFallback ? (
              <>
                <p className="text-sm text-foreground/85 leading-relaxed mt-2">
                  {relationFallback.translation}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded">
                    {relationFallbackSource === 'glossary' ? '离线释义' : '网络释义'}
                  </span>
                </div>
                <button
                  onClick={openRelationDetail}
                  className="w-full mt-3 py-2 rounded-lg bg-primary text-white text-xs font-medium hover-elevate active-elevate-2"
                >
                  查看「{relationFallback.word}」详情
                </button>
              </>
            ) : relationLoading ? (
              <p className="text-xs text-muted-foreground mt-2">正在查词…</p>
            ) : (
              <p className="text-xs text-muted-foreground mt-2">
                暂无释义，稍后再试。
              </p>
            )}
          </div>
        </div>,
        document.body,
      )}

      {/* 底部固定操作栏 */}
      <div className="sticky bottom-0 z-20">
        {current.status === 'passed' ? (
          <div className="bg-card/95 backdrop-blur border-t border-border px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
            <p className="text-sm font-medium text-success flex items-center justify-center gap-1">
              <Check className="w-4 h-4" />
              已掌握，不再进入复习
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">该词在其他词书里也不会再要求重背；左右滑动可继续看下一个</p>
            <button
              onClick={handleUnpass}
              className="mt-3.5 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-border bg-muted/60 text-foreground/80 font-semibold hover-elevate active-elevate-2"
            >
              <span className="relative inline-flex items-center justify-center w-7 h-7 rounded-md bg-success/15 text-success font-bold text-sm leading-none">
                过
                <span className="absolute left-1/2 top-1/2 w-8 h-[2px] -translate-x-1/2 -translate-y-1/2 -rotate-[32deg] bg-destructive rounded-full ring-1 ring-card" />
              </span>
              撤销「过」，回到未学
            </button>
          </div>
        ) : !wheelMode ? (
          /* 按钮模式 */
          <div className="bg-card/95 backdrop-blur border-t border-border px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <button
              onClick={enterWheelMode}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground mb-2.5 py-1 hover:text-primary"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              自定义加减次数
            </button>
            <div className="flex gap-3">
              {canDecrease && (
                <button
                  onClick={() => handleButtonAction(-1)}
                  className="flex-1 py-3.5 rounded-xl bg-muted text-foreground font-semibold flex items-center justify-center gap-1 hover-elevate active-elevate-2"
                >
                  <Minus className="w-4 h-4" />
                  1次
                </button>
              )}
              <button
                onClick={() => handleButtonAction(0)}
                className="flex-1 py-3.5 rounded-xl bg-accent text-white font-semibold flex items-center justify-center gap-1 hover-elevate active-elevate-2"
              >
                过
              </button>
              <button
                onClick={() => handleButtonAction(1)}
                className="flex-1 py-3.5 rounded-xl bg-primary text-white font-semibold flex items-center justify-center gap-1 hover-elevate active-elevate-2"
              >
                <Plus className="w-4 h-4" />
                1次
              </button>
            </div>
          </div>
        ) : (
          /* 轮盘模式：紧凑，只显示3个数字，确定/取消 */
          <div className="bg-card/90 backdrop-blur-md border-t border-border">
            {/* 顶部：取消 + 当前选中 + 确定 */}
            <div className="flex items-center justify-between px-5 pt-2.5 pb-1">
              <button
                onClick={cancelWheelMode}
                className="flex items-center gap-1 text-xs text-muted-foreground py-1 hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
                取消
              </button>
              <span className="text-sm font-semibold text-foreground">
                {passSelection
                  ? '过（已学会）'
                  : selectedNumber < 0
                    ? `还需背 ${reviewCountForWheel + selectedNumber} 次`
                    : `${selectedNumber > 0 ? '+' : ''}${selectedNumber} 次`}
              </span>
              <button
                onClick={confirmWheel}
                className="flex items-center gap-1 text-xs text-primary font-medium py-1 hover:text-primary/80"
              >
                <Check className="w-3.5 h-3.5" />
                确定
              </button>
            </div>

            {/* 紧凑轮盘：只显示3个数字（overflow:hidden） */}
            <div
              className="relative mx-auto select-none touch-none overflow-hidden"
              style={{ height: ITEM_H * 3, width: 140 }}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onMouseDown={onMouseDown}
            >
              {/* 中间选中框 */}
              <div
                className="absolute left-3 right-3 top-1/2 border-y border-primary/40 rounded-md pointer-events-none z-10"
                style={{ height: ITEM_H, transform: 'translateY(-50%)' }}
              />

              {/* 数字列 */}
              <div
                className="absolute left-0 right-0 top-1/2"
                style={{
                  transform: `translateY(calc(-50% + ${offset}px))`,
                  transition: dragging ? 'none' : 'transform 0.2s ease-out',
                }}
              >
                {wheelNumbers.map((n) => {
                  const allowed = n >= minDelta && n <= maxDelta;
                  const distance = Math.abs(n - selectedNumber);
                  const opacity = allowed ? (distance === 0 ? 1 : distance === 1 ? 0.35 : 0) : 0;
                  return (
                    <div
                      key={n}
                      className="flex items-center justify-center font-semibold"
                      style={{
                        height: ITEM_H,
                        opacity,
                        fontSize: n === selectedNumber ? 26 : 20,
                        color: n === selectedNumber ? book.color : '#6b7280',
                      }}
                    >
                      {n > 0 ? `+${n}` : n}
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="text-center text-[10px] text-muted-foreground/60 pb-2">
              上下滑动选择，停下后可再次调整，点确定执行
            </p>
            <div className="pb-[max(0.5rem,env(safe-area-inset-bottom))]" />
          </div>
        )}
      </div>
    </div>
  );
}

function normalizeMeaning(value: string): string {
  return stripMeaningPos(value)
    .replace(/[，,。；;、\s]/g, '')
    .trim();
}

function cleanDictMeaning(value: string): string {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/【名】.*$/, '')
    .trim();
}

function ExamExampleCard({ ex, hideMissingTranslation = false }: { ex: { source?: string; sentence: string; translation: string; meaning: string }; hideMissingTranslation?: boolean }) {
  return (
    <>
      {ex.source && <p className="text-[10px] text-muted-foreground/70 mb-1">{ex.source}</p>}
      <p className="text-sm text-foreground/85 italic leading-relaxed break-words">
        "{ex.sentence}"
      </p>
      {ex.translation ? (
        <p className="text-xs text-muted-foreground mt-1.5 break-words">{ex.translation}</p>
      ) : hideMissingTranslation ? null : (
        <p className="text-xs text-muted-foreground/60 mt-1.5">这句暂缺译文</p>
      )}
      {ex.meaning ? (
        <p className="text-[11px] text-info mt-1">释义：{ex.meaning}</p>
      ) : null}
    </>
  );
}

function buildMemoryTip(
  word: string,
  ra: { root: string; meaning: string; examples: string[] }[],
  example: string,
  translation: string,
): string {
  const directStory = WORD_STORIES[word.toLowerCase()];
  if (directStory) return `${word}：${directStory}。`;
  if (ra.length > 0) {
    const clean = (m: string) => m
      .replace(/^(前缀|后缀|词根)，?表示?/, '')
      .replace(/["“”]/g, '')
      .replace(/^表示/, '')
      .trim();
    const prefix = ra.find((r) => r.root.endsWith('-'));
    const suffix = ra.find((r) => r.root.startsWith('-'));
    const stem = ra.find((r) => !r.root.startsWith('-') && !r.root.endsWith('-')) || ra[0];
    const parts = ra.map((r) => `${r.root}（${clean(r.meaning)}）`).slice(0, 3).join(' + ');
    const core = translation.split(/[；;]/)[0]
      .replace(/^(?:n|v|vt|vi|adj|adv|prep|conj|pron|num|art|aux|int|abbr)(?:\s*\/\s*(?:n|v|vt|vi|adj|adv))?\.?\s*/i, '')
      .trim();
    const prefixMeaning = prefix ? clean(prefix.meaning) : '';
    const stemMeaning = stem ? clean(stem.meaning) : '';
    const suffixMeaning = suffix ? clean(suffix.meaning) : '';
    let bridge = '';
    if (prefix && /不|无|非|反/.test(prefixMeaning)) {
      bridge = `前缀把“${stemMeaning}”翻成相反面`;
    } else if (prefix && /离开|脱离|去掉/.test(prefixMeaning)) {
      bridge = `前缀表示从“${stemMeaning}”里离开、去掉`;
    } else if (prefix && /朝向|向|加强/.test(prefixMeaning)) {
      bridge = `前缀把动作朝“${stemMeaning}”这个方向推过去`;
    } else if (stemMeaning) {
      bridge = `核心落在“${stemMeaning}”这个意思上`;
    }
    if (suffixMeaning) {
      bridge += `${bridge ? '，' : ''}后缀只把它变成${/名词/.test(suffixMeaning) ? '名词' : /形容词/.test(suffixMeaning) ? '形容词' : /动词/.test(suffixMeaning) ? '动词' : '另一种词性'}`;
    }
    const family = stem.examples.filter((x) => x !== word).slice(0, 3).join('、');
    const story = WORD_STORIES[word.toLowerCase()] || '';
    const special = story || '';
    return `${word} = ${parts}。${special || (bridge ? `${bridge}，所以落到“${core}”` : `顺着词根义落到“${core}”`)}${family ? `；同族词 ${family} 一起记` : ''}。`;
  }
  if (example) return `直接背这句：${example}`;
  return `按音节分块读三遍，再合上书回忆释义：${word}。`;
}

function Section({
  icon, title, children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 bg-card rounded-2xl border border-border p-4 mt-3">
      <div className="flex items-center gap-1.5 text-primary mb-2.5">
        {icon}
        <span className="text-xs font-semibold">{title}</span>
      </div>
      {children}
    </div>
  );
}

function NoteEditor({ initial, onSave }: { initial: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(initial);
  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="记下词根、易混词、例句或自己的联想…"
        className="w-full px-3 py-2.5 bg-muted rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary/30"
      />
      <div className="flex justify-end mt-2">
        <button
          onClick={() => onSave(text.trim())}
          className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-medium"
        >
          保存笔记
        </button>
      </div>
    </div>
  );
}
