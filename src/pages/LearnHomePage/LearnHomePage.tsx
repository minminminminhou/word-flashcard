import { useState, useEffect, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronDown, Flame, BookMarked, RefreshCw, Target, Check } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import { getCurrentBookId, setCurrentBookId, subscribeCurrentBook } from '@/data/currentBook';
import { useWordStore } from '@/hooks/useWordStore';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { toast } from 'sonner';

const DAILY_KEY = 'vocabulary-app:daily-goal';
const REVIEW_CAP_KEY = 'vocabulary-app:daily-review-cap';

function getDailyGoal(): number {
  try {
    return parseInt(localStorage.getItem(DAILY_KEY) || '20', 10);
  } catch {
    return 20;
  }
}

// 每天最多排多少条到期复习；0 表示不限
function getReviewCap(): number {
  try {
    const v = parseInt(localStorage.getItem(REVIEW_CAP_KEY) || '60', 10);
    return isNaN(v) || v < 0 ? 60 : v;
  } catch {
    return 60;
  }
}

export default function LearnHomePage() {
  const navigate = useNavigate();
  const { getBookStats, getTotalStats, getTodayStats } = useWordStore();

  const [bookId, setBookId] = useState<string>(() => getCurrentBookId());
  const [showBookSheet, setShowBookSheet] = useState(false);
  const book = BOOKS.find((b) => b.id === bookId) ?? BOOKS[0];
  const isJapanese = book.id === JP_BOOK_ID;
  const jpLevel = getJPLevel(useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel));
  const stats = getBookStats(book.id);
  const totalStats = getTotalStats();
  const todayStats = getTodayStats();
  const [dailyGoal, setDailyGoal] = useState(getDailyGoal());
  const [dailyInput, setDailyInput] = useState(String(getDailyGoal()));
  const [reviewCap, setReviewCap] = useState(getReviewCap());
  const [reviewCapInput, setReviewCapInput] = useState(String(getReviewCap()));
  const [showDailySheet, setShowDailySheet] = useState(false);

  // 其他页面（词书库 / 词书详情）切换默认词书后，首页立刻跟着换
  useEffect(() => subscribeCurrentBook((id) => {
    if (BOOKS.some((b) => b.id === id)) setBookId(id);
  }), []);

  useEffect(() => {
    const id = getCurrentBookId();
    if (BOOKS.some((b) => b.id === id)) setBookId(id);
  }, []);

  const chooseBook = (id: string) => {
    const target = BOOKS.find((b) => b.id === id);
    if (!target) return;
    setCurrentBookId(id);
    setBookId(id);
    setShowBookSheet(false);
    toast.success(`默认词书已切换为「${target.name}」`);
  };

  const todayDone = todayStats.learned;
  const newToday = Math.max(0, dailyGoal - todayDone);
  const plannedNew = Math.min(stats.fresh, newToday);
  // 今日复习量 = 到期复习里按“每天复习上限”截一段，剩下的顺延到后面，不再一次压到 600+
  // 已复习的条数从当天记录里扣，数字会随着复习往下走
  const todayReviewed = todayStats.reviewed;
  const reviewQuota = reviewCap > 0 ? Math.max(0, reviewCap - todayReviewed) : stats.due;
  const plannedReview = Math.min(stats.due, reviewQuota);
  const todayRemaining = plannedNew + plannedReview;
  const goalDone = todayRemaining === 0;
  const reviewBacklog = Math.max(0, stats.due - plannedReview);
  const progressPct = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;

  const saveDailyGoal = () => {
    const n = parseInt(dailyInput, 10);
    const cap = parseInt(reviewCapInput, 10);
    if (isNaN(n) || n < 1 || n > 500) {
      toast.error('请输入1-500之间的数字');
      return;
    }
    if (isNaN(cap) || cap < 0 || cap > 1000) {
      toast.error('复习上限请填 0-1000，0 表示不限');
      return;
    }
    try {
      localStorage.setItem(DAILY_KEY, String(n));
      localStorage.setItem(REVIEW_CAP_KEY, String(cap));
      setDailyGoal(n);
      setReviewCap(cap);
      toast.success(`已设为每天 ${n} 个新词、复习 ${cap === 0 ? '不限' : `上限 ${cap}`}`);
      setShowDailySheet(false);
    } catch {
      toast.error('保存失败');
    }
  };

  return (
    <div className="min-h-screen">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-4 pt-12 pb-3">
        <button
          onClick={() => setShowBookSheet(true)}
          className="flex items-end gap-1 text-left"
          title="切换默认词书"
        >
          <span className="flex flex-col">
            <span className="text-[10px] font-normal text-muted-foreground leading-none mb-1">默认词书</span>
            <span className="flex items-center gap-1 text-lg font-semibold text-foreground leading-none">
              {book.name}
              {isJapanese && (
                <span className="text-xs font-normal text-muted-foreground">· {jpLevel.short}</span>
              )}
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </span>
          </span>
        </button>
        <button
          onClick={() => navigate('/search')}
          className="p-2 hover-elevate rounded-lg"
        >
          <Search className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* 词书进度条 */}
      <div className="px-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>{isJapanese ? `${jpLevel.short} 进度` : '词书进度'} {progressPct}%</span>
          <span>{stats.passed}/{stats.total}</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progressPct}%`, backgroundColor: book.color }}
          />
        </div>
      </div>

      {/* 开始学习大按钮区域 */}
      <div className="flex flex-col items-center justify-center py-10">
        <button
          onClick={() => navigate(`/learn/${book.id}`)}
          className="w-44 h-44 rounded-full flex flex-col items-center justify-center shadow-lg active:scale-95 transition-transform"
          style={{ backgroundColor: book.color }}
        >
          <span className="text-white/80 text-sm">
            {goalDone ? '今日完成' : '今日待学'}
          </span>
          {goalDone ? (
            <Check className="w-14 h-14 text-white my-1" />
          ) : (
            <span className="text-white text-5xl font-bold my-1">{todayRemaining}</span>
          )}
          <span className="text-white/80 text-sm">
            {goalDone ? `已学 ${todayDone} 词` : '个单词'}
          </span>
        </button>
        <p className="text-muted-foreground text-sm mt-5">
          新词 {plannedNew} · 复习 {plannedReview}
          {reviewBacklog > 0 ? `（到期共 ${stats.due}，其余顺延）` : ''}
        </p>
        {plannedReview > 0 && (
          <button
            onClick={() => navigate(`/book/${book.id}/list/due`)}
            className="mt-2 flex items-center gap-1 text-xs font-medium text-info"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            先复习今天到期的 {plannedReview} 词
          </button>
        )}
      </div>

      {/* 学习计划 */}
      <div className="px-4">
        <button
          onClick={() => setShowDailySheet(true)}
          className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover-elevate active-elevate-2"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent/15 flex items-center justify-center">
              <Target className="w-4.5 h-4.5 text-accent w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="font-medium text-sm text-foreground">每日学习计划</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                新词 {dailyGoal} / 天 · 复习 {reviewCap === 0 ? '不限' : `${reviewCap} / 天`}
              </p>
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground -rotate-90" />
        </button>
      </div>

      {/* 学习数据 */}
      <div className="px-4 mt-3">
        <div className="bg-card rounded-2xl border border-border p-4 grid grid-cols-3 gap-2">
          <div className="text-center">
            <div className="flex items-center justify-center text-accent mb-1">
              <Flame className="w-4 h-4" />
            </div>
            <p className="text-lg font-bold text-foreground">{totalStats.daysLearned}</p>
            <p className="text-[11px] text-muted-foreground">学习天数</p>
          </div>
          <div className="text-center border-x border-border">
            <div className="flex items-center justify-center text-primary mb-1">
              <BookMarked className="w-4 h-4" />
            </div>
            <p className="text-lg font-bold text-foreground">{stats.passed}</p>
            <p className="text-[11px] text-muted-foreground">已掌握</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center text-info mb-1">
              <RefreshCw className="w-4 h-4" />
            </div>
            <p className="text-lg font-bold text-foreground">{stats.due}</p>
            <p className="text-[11px] text-muted-foreground">待复习</p>
          </div>
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="px-4 mt-3 space-y-2">
        <button
          onClick={() => navigate(`/book/${book.id}`)}
          className="w-full bg-card rounded-xl border border-border p-4 flex items-center justify-between hover-elevate active-elevate-2"
        >
          <div className="text-left">
            <p className="font-medium text-sm text-foreground">单词分类</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isJapanese ? `全部 / 未学 / 收藏 / 错词 · 当前 ${jpLevel.short}` : '全部 / 未学 / 收藏 / 错词'}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground -rotate-90" />
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate(`/quiz/${book.id}`)}
            className="bg-card rounded-xl border border-border p-4 text-left hover-elevate active-elevate-2"
          >
            <p className="font-medium text-sm text-foreground">选择题测试</p>
            <p className="text-xs text-muted-foreground mt-0.5">看词选义 / 看义选词</p>
          </button>
          <button
            onClick={() => navigate('/stats')}
            className="bg-card rounded-xl border border-border p-4 text-left hover-elevate active-elevate-2"
          >
            <p className="font-medium text-sm text-foreground">学习统计</p>
            <p className="text-xs text-muted-foreground mt-0.5">记忆曲线与日历</p>
          </button>
        </div>
      </div>

      {/* 默认词书选择 */}
      <Sheet open={showBookSheet} onOpenChange={setShowBookSheet}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">选择默认词书</SheetTitle>
            <SheetDescription>
              之后每次打开 App 都从这本词书开始背；次数、笔记按词书保存。英语词书标过「过」的词会跨书共享，日语按级别独立记录。
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-2">
            {BOOKS.map((item) => {
              const s = getBookStats(item.id);
              const active = item.id === bookId;
              const pct = s.total > 0 ? Math.round((s.passed / s.total) * 100) : 0;
              const itemIsJapanese = item.id === JP_BOOK_ID;
              return (
                <button
                  key={item.id}
                  onClick={() => chooseBook(item.id)}
                  className={`w-full rounded-xl border p-3.5 flex items-center gap-3 text-left transition-colors ${
                    active ? 'border-primary bg-primary/5' : 'border-border bg-card'
                  }`}
                >
                  <span
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-sm"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.name.slice(0, 1)}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium text-sm text-foreground">
                      {item.name}
                      {itemIsJapanese && <span className="ml-1 text-xs font-normal text-muted-foreground">· {jpLevel.short}</span>}
                    </span>
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {itemIsJapanese
                        ? `入门 + N5—N1 · 当前 ${jpLevel.short} · 已学 ${pct}%`
                        : `${item.wordCount} 词 · 已学 ${pct}%`}
                    </span>
                  </span>
                  {active && <Check className="w-5 h-5 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => {
              setShowBookSheet(false);
              navigate('/books');
            }}
            className="w-full mt-4 py-3 rounded-xl bg-muted text-sm font-medium text-foreground hover-elevate active-elevate-2"
          >
            打开词书库
          </button>
        </SheetContent>
      </Sheet>

      {/* 每日学习量设置 */}
      <Sheet open={showDailySheet} onOpenChange={setShowDailySheet}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">每日学习计划</SheetTitle>
            <SheetDescription>分别设置每天的新词量和到期复习量</SheetDescription>
          </SheetHeader>
          <div className="mt-5">
            <label className="text-xs text-muted-foreground mb-2 block">每日新词（1-500词）</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="500"
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="输入每日新词量"
              />
            </div>
            <div className="flex gap-2 mt-3">
              {[10, 20, 30, 50, 100].map((n) => (
                <button
                  key={n}
                  onClick={() => setDailyInput(String(n))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                    parseInt(dailyInput, 10) === n
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <label className="text-xs text-muted-foreground mt-5 mb-2 block">每日复习上限（0 表示不限）</label>
            <input
              type="number"
              min="0"
              max="1000"
              value={reviewCapInput}
              onChange={(e) => setReviewCapInput(e.target.value)}
              className="w-full px-4 py-3 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="默认 60"
            />
            <div className="flex gap-2 mt-3">
              {[0, 30, 60, 100, 150].map((n) => (
                <button
                  key={n}
                  onClick={() => setReviewCapInput(String(n))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                    parseInt(reviewCapInput, 10) === n
                      ? 'bg-info text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {n === 0 ? '不限' : n}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              首页「今日待学」= 今天还没背的新词 + 今天到期的复习（按上限截取）。到期复习超过上限的部分会自动顺延，不会一次堆几百个。
            </p>
            <button
              onClick={saveDailyGoal}
              className="w-full mt-4 py-3 bg-primary text-white rounded-xl text-sm font-medium flex items-center justify-center gap-1 hover-elevate active-elevate-2"
            >
              <Check className="w-4 h-4" />
              保存计划
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
