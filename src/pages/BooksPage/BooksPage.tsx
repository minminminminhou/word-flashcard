import { useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ChevronRight, SpellCheck, CheckCircle2, Layers } from 'lucide-react';
import { BOOKS, BOOK_CATEGORIES } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import { getCurrentBookId, setCurrentBookId } from '@/data/currentBook';
import { useWordStore } from '@/hooks/useWordStore';
import { toast } from 'sonner';

export default function BooksPage() {
  const navigate = useNavigate();
  const { getBookStats } = useWordStore();
  const jpLevel = getJPLevel(useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel));
  const [currentBookId, setCurrentBookIdState] = useState<string>(() => getCurrentBookId());
  const [activeCat, setActiveCat] = useState<string>(() => {
    const current = BOOKS.find((b) => b.id === getCurrentBookId());
    return current?.category || 'college';
  });
  const [search, setSearch] = useState('');

  // 点开一本词书时顺手把它设为默认；用户不用再回到详情页找「设为默认」
  const openBook = (id: string) => {
    const target = BOOKS.find((b) => b.id === id);
    setCurrentBookId(id);
    setCurrentBookIdState(id);
    if (target) toast.success(`默认词书已切换为「${target.name}」`);
    navigate(`/book/${id}`);
  };

  const filtered = BOOKS.filter((b) => {
    const matchCat = search ? true : b.category === activeCat;
    const matchSearch = !search || b.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen">
      {/* 顶部 */}
      <div className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="flex items-center px-4 h-14">
          <button onClick={() => navigate('/', { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="font-semibold text-base flex-1 text-center">词书库</h1>
          <div className="w-9" />
        </div>

        {/* 搜索 */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              placeholder="搜索词书"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* 分类tab */}
        <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
          {BOOK_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                activeCat === cat.id
                  ? 'text-white'
                  : 'bg-muted text-muted-foreground'
              }`}
              style={activeCat === cat.id ? { backgroundColor: cat.color } : {}}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* 词书列表 */}
      <div className="px-4 py-3 space-y-2">
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-12">未找到相关词书</p>
        ) : (
          filtered.map((book) => {
            const stats = getBookStats(book.id);
            const pct = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;
            const isCurrent = book.id === currentBookId;
            const isJapanese = book.id === JP_BOOK_ID;
            return (
              <div
                key={book.id}
                className="bg-card rounded-xl border border-border p-3.5 hover-elevate active-elevate-2"
              >
                <div
                  onClick={() => openBook(book.id)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-sm"
                    style={{ backgroundColor: book.color }}
                  >
                    {book.name.slice(0, 1)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {book.name}
                      {isCurrent && (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 text-[10px] font-normal text-primary align-middle">
                          <CheckCircle2 className="w-3 h-3" />默认
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {isJapanese
                        ? `入门 + N5—N1 · 当前 ${jpLevel.short} · 已学 ${pct}%`
                        : `${book.wordCount} 词 · 已学 ${pct}%`}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </div>
                <div className="flex gap-2 mt-2.5 pt-2.5 border-t border-border/50">
                  <button
                    onClick={() => openBook(book.id)}
                    className="flex-1 py-1.5 rounded-lg bg-muted text-xs text-foreground font-medium hover-elevate active-elevate-2"
                  >
                    开始学习
                  </button>
                  {isJapanese ? (
                    <button
                      onClick={() => openBook(book.id)}
                      className="flex-1 py-1.5 rounded-lg bg-primary/10 text-xs text-primary font-medium flex items-center justify-center gap-1 hover-elevate active-elevate-2"
                    >
                      <Layers className="w-3 h-3" />
                      选择级别
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setCurrentBookId(book.id);
                        setCurrentBookIdState(book.id);
                        navigate(`/spelling/${book.id}`);
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-primary/10 text-xs text-primary font-medium flex items-center justify-center gap-1 hover-elevate active-elevate-2"
                    >
                      <SpellCheck className="w-3 h-3" />
                      拼写测试
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
