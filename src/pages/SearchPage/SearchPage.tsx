import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, SearchX, Clock } from 'lucide-react';
import { useWordStore } from '@/hooks/useWordStore';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { setJapaneseLevel } from '@/data/japaneseLevel';

const HISTORY_KEY = 'vocabulary-app:search-history';

function loadHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function SearchPage() {
  const navigate = useNavigate();
  const { getAllWords } = useWordStore();
  const allWords = getAllWords();

  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<string[]>(loadHistory);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim().toLowerCase();
    // 按单词名去重，保留第一个匹配
    const seen = new Set<string>();
    const matched: typeof allWords = [];
    for (const w of allWords) {
      const key = w.word.toLowerCase();
      if ((key.includes(q) || w.phonetic.toLowerCase().includes(q) || w.translation.includes(query.trim())) && !seen.has(key)) {
        seen.add(key);
        matched.push(w);
      }
    }
    // 按字母顺序排序，不按词书顺序
    matched.sort((a, b) => a.word.toLowerCase().localeCompare(b.word.toLowerCase()));
    return matched.slice(0, 50);
  }, [query, allWords]);

  const saveHistory = (term: string) => {
    const next = [term, ...history.filter((h) => h !== term)].slice(0, 10);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // 静默
    }
  };

  const openWord = (bookId: string, wordId: string, term: string) => {
    saveHistory(term);
    if (bookId === JP_BOOK_ID) setJapaneseLevel(wordId.split('-')[1]);
    navigate(`/word/${bookId}/${wordId}?from=search&returnTo=${encodeURIComponent('/search')}`);
  };

  const bookName = (id: string) => BOOKS.find((b) => b.id === id)?.name ?? '';

  return (
    <div className="min-h-screen">
      {/* 顶部搜索栏 */}
      <div className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="flex items-center gap-2 px-4 h-14">
          <button onClick={() => navigate('/', { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索单词、假名或中文释义"
              className="w-full pl-9 pr-4 py-2 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>
      </div>

      {/* 搜索历史 */}
      {!query && history.length > 0 && (
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-foreground">搜索历史</p>
            <button
              onClick={() => {
                setHistory([]);
                try { localStorage.removeItem(HISTORY_KEY); } catch { /* 静默 */ }
              }}
              className="text-xs text-muted-foreground"
            >
              清空
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((h) => (
              <button
                key={h}
                onClick={() => setQuery(h)}
                className="flex items-center gap-1 px-3 py-1.5 bg-muted rounded-full text-xs text-foreground"
              >
                <Clock className="w-3 h-3 text-muted-foreground" />
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 搜索结果 */}
      <div className="px-4 py-3">
        {query && results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <SearchX className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">未找到「{query}」相关单词</p>
          </div>
        ) : (
          <div className="space-y-2">
            {results.map((w) => (
              <div
                key={w.id}
                onClick={() => openWord(w.bookId, w.id, query.trim())}
                className="bg-card rounded-xl border border-border p-3.5 cursor-pointer hover-elevate active-elevate-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-base text-foreground">{w.word}</span>
                    <span className="text-xs text-muted-foreground ml-2">{w.phonetic}</span>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{w.translation}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground/70 shrink-0">
                    {bookName(w.bookId)}
                    {w.bookId === JP_BOOK_ID && ` · ${getJPLevel(w.id.split('-')[1]).short}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
