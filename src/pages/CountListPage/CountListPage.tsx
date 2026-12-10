import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search, Repeat } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { useWordStore } from '@/hooks/useWordStore';

export default function CountListPage() {
  const { bookId = '' } = useParams();
  const navigate = useNavigate();
  const { getWordsByBook, getActiveReviewCounts } = useWordStore();

  const book = BOOKS.find((b) => b.id === bookId);
  const words = getWordsByBook(bookId);
  const activeCounts = getActiveReviewCounts(bookId);
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    const n = parseInt(searchValue, 10);
    if (!isNaN(n) && n > 0) {
      navigate(`/book/${bookId}/list/count-${n}`);
      setSearchValue('');
    }
  };

  const countFor = (n: number) =>
    words.filter((w) => w.reviewCount === n && w.status !== 'passed').length;

  return (
    <div className="min-h-screen">
      {/* 顶部 */}
      <div className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="flex items-center px-4 h-14">
          <button onClick={() => navigate(`/book/${bookId}`, { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <h1 className="font-semibold text-base flex-1 text-center">次数列表</h1>
          <div className="w-9" />
        </div>

        {/* 次数搜索 */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="number"
              min="1"
              placeholder="输入次数快速进入，如 5"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="w-full pl-9 pr-4 py-2.5 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>
      </div>

      {/* 次数模块网格 */}
      <div className="px-4 py-4">
        {activeCounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Repeat className="w-12 h-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">还没有分类的单词</p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              在单词列表中长按单词即可设置复习次数
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {activeCounts.map((n) => (
              <button
                key={n}
                onClick={() => navigate(`/book/${bookId}/list/count-${n}`)}
                className="bg-card rounded-2xl border border-border p-4 flex flex-col items-center hover-elevate active-elevate-2"
              >
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center mb-2 text-white font-bold"
                  style={{ backgroundColor: book?.color ?? '#1FA971' }}
                >
                  {n}
                </div>
                <p className="text-xs text-foreground font-medium">还需背{n}次</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{countFor(n)} 个单词</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
