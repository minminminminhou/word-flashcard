import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Layers, Clock, ListOrdered, CheckCircle2, Star, AlertCircle, ListChecks, SpellCheck } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { setCurrentBookId } from '@/data/currentBook';
import { useWordStore } from '@/hooks/useWordStore';
import { toast } from 'sonner';

export default function BookPage() {
  const { bookId = '' } = useParams();
  const navigate = useNavigate();
  const { getBookStats, getActiveReviewCounts } = useWordStore();

  const book = BOOKS.find((b) => b.id === bookId);
  const stats = getBookStats(bookId);
  const activeCounts = getActiveReviewCounts(bookId);

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        词书不存在
      </div>
    );
  }

  const pct = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;

  const setAsCurrent = () => {
    setCurrentBookId(book.id);
    toast.success(`默认词书已设为「${book.name}」`);
    navigate('/');
  };

  const entries = [
    {
      label: '全部单词',
      desc: `共 ${stats.total} 个单词`,
      icon: Layers,
      color: '#54A0FF',
      onClick: () => navigate(`/book/${bookId}/list/all`),
    },
    {
      label: '未学单词',
      desc: `${stats.unlearned} 个单词`,
      icon: Clock,
      color: '#FF9F43',
      onClick: () => navigate(`/book/${bookId}/list/unlearned`),
    },
    {
      label: '次数列表',
      desc: `${activeCounts.length} 个次数分类`,
      icon: ListOrdered,
      color: '#1FA971',
      onClick: () => navigate(`/book/${bookId}/counts`),
    },
    {
      label: '今日待复习',
      desc: `${stats.due} 个到期单词`,
      icon: Clock,
      color: '#EE5A24',
      onClick: () => navigate(`/book/${bookId}/list/due`),
    },
    {
      label: '收藏单词',
      desc: '详情页点星标收藏',
      icon: Star,
      color: '#F6B93B',
      onClick: () => navigate(`/book/${bookId}/list/bookmarked`),
    },
    {
      label: '错词本',
      desc: '选择题答错自动收录',
      icon: AlertCircle,
      color: '#EB3B5A',
      onClick: () => navigate(`/book/${bookId}/list/wrong`),
    },
  ];

  return (
    <div className="min-h-screen">
      {/* 顶部 */}
      <div className="flex items-center justify-between px-4 pt-12 pb-3">
        <button onClick={() => navigate('/books', { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="font-semibold text-base">{book.name}</h1>
        <button
          onClick={() => navigate(`/learn/${bookId}`)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-white hover-elevate active-elevate-2"
          style={{ backgroundColor: book.color }}
        >
          <Play className="w-3.5 h-3.5" />
          学习
        </button>
      </div>

      {/* 词书进度卡片 */}
      <div className="px-4">
        <div className="rounded-2xl p-5 text-white" style={{ backgroundColor: book.color }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm opacity-90">学习进度</span>
            <span className="text-2xl font-bold">{pct}%</span>
          </div>
          <div className="h-2 bg-white/25 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between mt-3 text-xs opacity-90">
            <span>共 {stats.total} 词</span>
            <span>已掌握 {stats.passed}</span>
            <span>复习中 {stats.reviewing}</span>
          </div>
        </div>
      </div>

      <div className="px-4 mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => navigate(`/quiz/${bookId}`)}
          className="bg-card rounded-xl border border-border p-3.5 flex items-center gap-2 hover-elevate active-elevate-2"
        >
          <ListChecks className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-foreground">选择题测试</span>
        </button>
        <button
          onClick={() => navigate(`/spelling/${bookId}`)}
          className="bg-card rounded-xl border border-border p-3.5 flex items-center gap-2 hover-elevate active-elevate-2"
        >
          <SpellCheck className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium text-foreground">拼写测试</span>
        </button>
      </div>

      {/* 三大分类入口 */}
      <div className="px-4 mt-4 space-y-3">
        {entries.map((entry) => {
          const Icon = entry.icon;
          return (
            <button
              key={entry.label}
              onClick={entry.onClick}
              className="w-full bg-card rounded-2xl border border-border p-4 flex items-center gap-3 hover-elevate active-elevate-2"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: entry.color + '18' }}
              >
                <Icon className="w-6 h-6" style={{ color: entry.color }} />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium text-sm text-foreground">{entry.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{entry.desc}</p>
              </div>
              <ListOrdered className="w-4 h-4 text-muted-foreground rotate-180" />
            </button>
          );
        })}
      </div>

      {/* 已掌握入口 */}
      <div className="px-4 mt-3">
        <button
          onClick={() => navigate(`/book/${bookId}/list/passed`)}
          className="w-full bg-card rounded-2xl border border-border p-4 flex items-center gap-3 hover-elevate active-elevate-2"
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-muted">
            <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-sm text-foreground">已掌握单词</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stats.passed} 个单词</p>
          </div>
        </button>
      </div>

      {/* 设为当前词书 */}
      <div className="px-4 mt-6">
        <button
          onClick={setAsCurrent}
          className="w-full py-3.5 rounded-xl bg-muted text-foreground font-medium text-sm hover-elevate active-elevate-2"
        >
          设为默认词书
        </button>
      </div>
    </div>
  );
}
