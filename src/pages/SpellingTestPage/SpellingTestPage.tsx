import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X, RefreshCw, Volume2, Eye, EyeOff, Trophy } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID } from '@/data/japanese';
import { setCurrentBookId } from '@/data/currentBook';
import { useWordStore } from '@/hooks/useWordStore';
import { speakWord } from '@/lib/speak';
import { toast } from 'sonner';

export default function SpellingTestPage() {
  const { bookId = '' } = useParams();
  const navigate = useNavigate();
  const { getWordsByBook, getBookStats, answerCorrect, markWrong } = useWordStore();

  const [selectedBookId, setSelectedBookId] = useState(bookId);
  const book = BOOKS.find((b) => b.id === selectedBookId);
  const allWords = getWordsByBook(selectedBookId);

  // 测试状态
  const [testWords, setTestWords] = useState<typeof allWords>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [testCount, setTestCount] = useState(10);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const advanceTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
  }, []);

  // 随机选择测试单词
  const startTest = (count: number) => {
    const shuffled = [...allWords].sort(() => Math.random() - 0.5);
    setTestWords(shuffled.slice(0, count));
    setCurrentIndex(0);
    setUserInput('');
    setShowAnswer(false);
    setResult(null);
    setCorrectCount(0);
    setWrongCount(0);
    setTestCount(count);
    setStarted(true);
    setFinished(false);
    setShowHint(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const currentWord = testWords[currentIndex];

  const checkAnswer = () => {
    if (!currentWord || result) return;
    const isCorrect = userInput.trim().toLowerCase() === currentWord.word.toLowerCase();
    setResult(isCorrect ? 'correct' : 'wrong');
    setShowAnswer(true);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      // 有剩余次数的减一次，没给过次数的直接判「过」
      answerCorrect(currentWord.id);
      // 拼对了不停留，短暂展示后自动进入下一题
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => {
        advanceTimer.current = null;
        nextWord();
      }, 700);
    } else {
      setWrongCount((w) => w + 1);
      markWrong(currentWord.id);
    }
  };

  const nextWord = () => {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    if (currentIndex >= testWords.length - 1) {
      setFinished(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setUserInput('');
    setShowAnswer(false);
    setResult(null);
    setShowHint(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (result) {
        // 拼对时已经在自动跳下一题，这里只处理拼错后的手动继续
        if (result === 'wrong') nextWord();
      } else {
        checkAnswer();
      }
    }
  };

  const handlePronounce = () => {
    if (currentWord && !speakWord(currentWord.word)) {
      toast.info('当前设备不支持语音朗读，可换用系统浏览器打开');
    }
  };

  // 日语不考拼写：直接引导回词书，避免从旧链接或手动输入路由进入
  if (book?.id === JP_BOOK_ID) {
    return (
      <div className="min-h-screen flex flex-col bg-background px-5 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate(`/book/${JP_BOOK_ID}`, { replace: true })} className="p-2 -ml-2 rounded-lg hover-elevate">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold">拼写测试</span>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 text-center">
          <Trophy className="w-10 h-10 text-primary mx-auto mb-3" />
          <p className="text-base font-semibold text-foreground">日语不提供拼写测试</p>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            日语输入法不统一，硬考拼写容易把「假名」和「汉字」混在一起。日语词书只保留选择题，按当前级别出题。
          </p>
        </div>
        <button
          onClick={() => navigate(`/quiz/${JP_BOOK_ID}`, { replace: true })}
          className="w-full mt-4 py-3.5 rounded-xl bg-primary text-white font-medium"
        >
          去做日语选择题
        </button>
      </div>
    );
  }

  // 开始页面
  if (!started) {
    // 未选择词书时显示词书选择
    if (!selectedBookId) {
      return (
        <div className="min-h-screen bg-background">
          <div className="flex items-center justify-between px-4 pt-12 pb-2">
            <button onClick={() => navigate('/books', { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <span className="text-base font-semibold text-foreground">拼写测试</span>
            <div className="w-9" />
          </div>

          <div className="px-4 py-8">
            <div className="bg-card rounded-2xl border border-border p-6 text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center mb-4">
                <Trophy className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-foreground mb-2">选择测试词书</h2>
              <p className="text-sm text-muted-foreground">
                选择要测试的词书，根据释义拼写单词
              </p>
            </div>

            <div className="space-y-2">
              {BOOKS.filter((b) => b.id !== JP_BOOK_ID).map((b) => {
                const stats = getBookStats(b.id);
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelectedBookId(b.id);
                      if (bookId) setCurrentBookId(b.id);
                    }}
                    className="w-full flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover-elevate active-elevate-2"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-sm"
                      style={{ backgroundColor: b.color }}
                    >
                      {b.name.slice(0, 1)}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-foreground">{b.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {b.wordCount} 词 · 已学 {stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-between px-4 pt-12 pb-2">
          <button
            onClick={() => {
              if (bookId) {
                navigate(`/book/${bookId}`);
              } else {
                setSelectedBookId('');
              }
            }}
            className="p-2 -ml-2 hover-elevate rounded-lg"
          >
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <span className="text-base font-semibold text-foreground">拼写测试</span>
          <div className="w-9" />
        </div>

        <div className="px-4 py-8">
          <div className="bg-card rounded-2xl border border-border p-6 text-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center mb-4">
              <Trophy className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">
              {book?.name || '词书'} 拼写测试
            </h2>
            <p className="text-sm text-muted-foreground">
              根据释义拼写单词，测试你的记忆效果
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              共 {allWords.length} 词可选
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground px-1">选择测试数量</p>
            {[10, 20, 50, 100].map((count) => (
              <button
                key={count}
                onClick={() => startTest(count)}
                disabled={allWords.length < count}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-card border border-border hover-elevate active-elevate-2 disabled:opacity-50"
              >
                <span className="text-sm text-foreground">{count} 词测试</span>
                <span className="text-xs text-muted-foreground">
                  {allWords.length >= count ? '开始测试' : '词数不足'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 结果页面
  if (finished) {
    const accuracy = testWords.length > 0 ? Math.round((correctCount / testWords.length) * 100) : 0;
    return (
      <div className="min-h-screen bg-background">
        <div className="flex items-center justify-between px-4 pt-12 pb-2">
          <button onClick={() => navigate(selectedBookId ? `/book/${selectedBookId}` : '/books', { replace: true })} className="p-2 -ml-2 hover-elevate rounded-lg">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <span className="text-base font-semibold text-foreground">测试结果</span>
          <div className="w-9" />
        </div>

        <div className="px-4 py-8">
          <div className="bg-card rounded-2xl border border-border p-6 text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-4">
              <Trophy className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">测试完成！</h2>
            <p className="text-4xl font-bold text-primary mb-4">{accuracy}%</p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold text-foreground">{testWords.length}</p>
                <p className="text-xs text-muted-foreground">总题数</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{correctCount}</p>
                <p className="text-xs text-muted-foreground">正确</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{wrongCount}</p>
                <p className="text-xs text-muted-foreground">错误</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => startTest(testCount)}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-primary text-white font-medium hover-elevate active-elevate-2"
            >
              <RefreshCw className="w-4 h-4" />
              再测一次
            </button>
            <button
              onClick={() => setStarted(false)}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-xl bg-card border border-border text-foreground font-medium hover-elevate active-elevate-2"
            >
              返回选择
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 测试页面
  if (!currentWord) return null;

  const firstMeaning = currentWord.translation.split('；')[0];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <button onClick={() => setStarted(false)} className="p-2 -ml-2 hover-elevate rounded-lg">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-sm text-muted-foreground">
          {currentIndex + 1} / {testWords.length}
        </span>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-success">{correctCount}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-destructive">{wrongCount}</span>
        </div>
      </div>

      {/* 进度条 */}
      <div className="px-4 mb-4">
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${((currentIndex + 1) / testWords.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 px-4 flex flex-col">
        {/* 释义卡片 */}
        <div className="bg-card rounded-2xl border border-border p-6 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted-foreground">请根据释义拼写单词</span>
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-xs text-primary flex items-center gap-1"
            >
              {showHint ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              {showHint ? '隐藏提示' : '显示提示'}
            </button>
          </div>
          <p className="text-lg text-foreground font-medium leading-relaxed">
            {firstMeaning}
          </p>
          {showHint && (
            <p className="text-sm text-primary mt-2 font-mono tracking-widest">
              {currentWord.word[0]}{'_'.repeat(Math.max(currentWord.word.length - 1, 0))}
            </p>
          )}
          {currentWord.translation.split('；').length > 1 && (
            <p className="text-xs text-muted-foreground mt-2">
              其他释义：{currentWord.translation.split('；').slice(1).join('；')}
            </p>
          )}
        </div>

        {/* 输入框 */}
        <div className="mb-4">
          <input
            ref={inputRef}
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!!result}
            placeholder="输入单词拼写..."
            className={`w-full px-4 py-4 rounded-xl text-lg text-center font-mono tracking-wider outline-none transition-colors ${
              result === 'correct'
                ? 'bg-success/10 border-2 border-success text-success'
                : result === 'wrong'
                ? 'bg-destructive/10 border-2 border-destructive text-destructive'
                : 'bg-card border-2 border-border focus:border-primary'
            }`}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        {/* 答案显示 */}
        {showAnswer && (
          <div className={`rounded-xl p-4 mb-4 ${result === 'correct' ? 'bg-success/10' : 'bg-destructive/10'}`}>
            <div className="flex items-center gap-2 mb-2">
              {result === 'correct' ? (
                <Check className="w-5 h-5 text-success" />
              ) : (
                <X className="w-5 h-5 text-destructive" />
              )}
              <span className={`font-medium ${result === 'correct' ? 'text-success' : 'text-destructive'}`}>
                {result === 'correct' ? '回答正确！' : '回答错误'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">{currentWord.word}</span>
              <span className="text-sm text-muted-foreground">{currentWord.phonetic}</span>
              <button onClick={handlePronounce} className="p-1 rounded-full hover:bg-muted">
                <Volume2 className="w-4 h-4 text-primary" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{currentWord.translation}</p>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="mt-auto pb-[max(2rem,env(safe-area-inset-bottom))]">
          {!result ? (
            <button
              onClick={checkAnswer}
              disabled={!userInput.trim()}
              className="w-full py-4 rounded-xl bg-primary text-white font-medium hover-elevate active-elevate-2 disabled:opacity-50"
            >
              确认答案
            </button>
          ) : result === 'correct' ? (
            <p className="w-full py-4 text-center text-sm text-success font-medium">
              拼写正确，自动进入下一题…
            </p>
          ) : (
            <button
              onClick={nextWord}
              className="w-full py-4 rounded-xl bg-primary text-white font-medium hover-elevate active-elevate-2"
            >
              {currentIndex >= testWords.length - 1 ? '查看结果' : '下一题'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
