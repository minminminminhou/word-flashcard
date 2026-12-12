import { useMemo, useState, useSyncExternalStore } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Volume2, Check, X, Trophy, RefreshCw, ChevronRight } from 'lucide-react';
import { BOOKS } from '@/data/books';
import { JP_BOOK_ID, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import { useWordStore } from '@/hooks/useWordStore';
import type { IWord } from '@/data/wordPool';
import { speakWord } from '@/lib/speak';

type Mode = 'word2meaning' | 'meaning2word' | 'audio2meaning';
type Phase = 'setup' | 'playing' | 'result';

interface Question {
  word: IWord;
  prompt: string;
  options: string[];
  answer: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestions(words: IWord[], mode: Mode, count: number): Question[] {
  const usable = words.filter((w) => w.word && w.translation);
  const picked = shuffle(usable).slice(0, count);
  const result: Question[] = [];
  for (const word of picked) {
    const correct = mode === 'meaning2word' ? word.word : word.translation;
    const pool = usable
      .filter((w) => (mode === 'meaning2word' ? w.word : w.translation) !== correct)
      .map((w) => (mode === 'meaning2word' ? w.word : w.translation));
    const distractors = shuffle(Array.from(new Set(pool))).slice(0, 3);
    result.push({
      word,
      prompt: mode === 'meaning2word' ? word.translation : word.word,
      options: shuffle([correct, ...distractors]),
      answer: correct,
    });
  }
  return result;
}

const MODES: { id: Mode; label: string; desc: string }[] = [
  { id: 'word2meaning', label: '看词选义', desc: '给英文单词，选中文释义' },
  { id: 'meaning2word', label: '看义选词', desc: '给中文释义，选英文单词' },
  { id: 'audio2meaning', label: '听音选义', desc: '听发音，选中文释义' },
];

const JP_MODES: { id: Mode; label: string; desc: string }[] = [
  { id: 'word2meaning', label: '看词选义', desc: '给日语单词，选中文释义' },
  { id: 'meaning2word', label: '看义选词', desc: '给中文释义，选日语单词' },
  { id: 'audio2meaning', label: '听音选义', desc: '听日语假名发音，选中文释义' },
];

export default function ChoiceQuizPage() {
  const { bookId = 'cet4' } = useParams();
  const navigate = useNavigate();
  const { getWordsByBook, markWrong, answerCorrect } = useWordStore();
  const book = BOOKS.find((b) => b.id === bookId) ?? BOOKS[0];
  const isJapanese = book.id === JP_BOOK_ID;
  const jpLevel = getJPLevel(useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel));
  const modes = isJapanese ? JP_MODES : MODES;
  const speak = (word: IWord) =>
    speakWord(word.word, 1, word.bookId === 'japanese' ? { lang: 'ja', reading: word.phonetic } : undefined);
  const words = getWordsByBook(book.id);
  // 已经「过」的词不再出现在选义类题目里（拼写测试里仍然可以出现）
  const quizWords = useMemo(
    () => words.filter((w) => w.status !== 'passed' && w.word && w.translation),
    [words],
  );

  const [phase, setPhase] = useState<Phase>('setup');
  const [mode, setMode] = useState<Mode>('word2meaning');
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongWords, setWrongWords] = useState<IWord[]>([]);

  const current = questions[index];
  const finished = phase === 'result';

  const start = () => {
    const qs = buildQuestions(quizWords, mode, count);
    if (qs.length === 0) return;
    setQuestions(qs);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setWrongWords([]);
    setPhase('playing');
    if (mode === 'audio2meaning' && qs[0]) {
      setTimeout(() => speak(qs[0].word), 300);
    }
  };

  const choose = (option: string) => {
    if (selected || !current) return;
    setSelected(option);
    if (option === current.answer) {
      setCorrectCount((c) => c + 1);
      // 有剩余次数的减一次，没给过次数的直接判「过」
      answerCorrect(current.word.id);
      // 选对了不停留，直接跳下一题
      window.setTimeout(() => next(), 520);
    } else {
      markWrong(current.word.id);
      setWrongWords((prev) => [...prev, current.word]);
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase('result');
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setSelected(null);
    if (mode === 'audio2meaning') {
      const q = questions[nextIndex];
      if (q) setTimeout(() => speak(q.word), 250);
    }
  };

  const accuracy = useMemo(
    () => (questions.length ? Math.round((correctCount / questions.length) * 100) : 0),
    [correctCount, questions.length],
  );

  if (finished) {
    return (
      <div className="min-h-screen flex flex-col bg-background px-5 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate(`/book/${bookId}`, { replace: true })} className="p-2 -ml-2 rounded-lg hover-elevate">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold">测试结果</span>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6 text-center">
          <Trophy className="w-10 h-10 text-primary mx-auto mb-3" />
          <p className="text-3xl font-bold text-foreground">{accuracy}%</p>
          <p className="text-xs text-muted-foreground mt-1">正确率</p>
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <span className="text-success">答对 {correctCount}</span>
            <span className="text-destructive">答错 {questions.length - correctCount}</span>
          </div>
        </div>

        {wrongWords.length > 0 && (
          <div className="bg-card border border-border rounded-2xl p-4 mt-4">
            <p className="text-sm font-medium mb-2">错词已记入错词本</p>
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {wrongWords.map((w) => (
                <button
                  key={w.id}
                  onClick={() => navigate(`/word/${w.bookId}/${w.id}?from=quiz&returnTo=${encodeURIComponent(`/quiz/${bookId}`)}`)}
                  className="w-full flex items-center justify-between text-left py-1.5 border-b border-border/50 last:border-0"
                >
                  <span className="text-sm font-medium">{w.word}</span>
                  <span className="text-xs text-muted-foreground truncate ml-3 max-w-[60%]">{w.translation}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-6 flex gap-3">
          <button
            onClick={() => setPhase('setup')}
            className="flex-1 py-3 rounded-xl bg-muted text-foreground font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            再来一组
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 py-3 rounded-xl bg-primary text-white font-medium"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && current) {
    return (
      <div className="min-h-screen flex flex-col bg-background px-5 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <button onClick={() => navigate(`/book/${bookId}`, { replace: true })} className="p-2 -ml-2 rounded-lg hover-elevate">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-muted-foreground">{index + 1} / {questions.length}</span>
          <span className="text-xs text-success">{correctCount} 对</span>
        </div>
        <div className="h-1 bg-muted rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 mt-5 text-center">
          {mode === 'audio2meaning' ? (
            <>
              <p className="text-xs text-muted-foreground mb-4">听发音，选出正确释义</p>
              <button
                onClick={() => speak(current.word)}
                className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto hover-elevate"
              >
                <Volume2 className="w-8 h-8 text-primary" />
              </button>
              <p className="text-xs text-muted-foreground mt-3">点击喇叭重听</p>
            </>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-3">
                {mode === 'word2meaning' ? '选出正确的中文释义' : isJapanese ? '选出正确的日语单词' : '选出正确的英文单词'}
              </p>
              <p className={`font-bold text-foreground break-words ${mode === 'word2meaning' ? 'text-3xl' : 'text-xl leading-relaxed'}`}>
                {current.prompt}
              </p>
              {mode === 'word2meaning' && (
                <button
                  onClick={() => speak(current.word)}
                  className="mt-3 p-1.5 rounded-full bg-muted inline-flex"
                >
                  <Volume2 className="w-4 h-4 text-primary" />
                </button>
              )}
            </>
          )}
        </div>

        <div className="space-y-2.5 mt-5">
          {current.options.map((option) => {
            const isAnswer = option === current.answer;
            const picked = selected === option;
            let cls = 'bg-card border-border text-foreground';
            if (selected) {
              if (isAnswer) cls = 'bg-success/10 border-success text-success';
              else if (picked) cls = 'bg-destructive/10 border-destructive text-destructive';
              else cls = 'bg-card border-border text-muted-foreground';
            }
            return (
              <button
                key={option}
                onClick={() => choose(option)}
                disabled={!!selected}
                className={`w-full min-h-[56px] px-4 py-3 rounded-xl border text-left text-sm font-medium transition-colors ${cls}`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className={mode === 'meaning2word' ? 'text-base' : ''}>{option}</span>
                  {selected && isAnswer && <Check className="w-4 h-4 shrink-0" />}
                  {selected && picked && !isAnswer && <X className="w-4 h-4 shrink-0" />}
                </span>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="mt-4">
            {selected === current.answer ? (
              <p className="text-sm text-success text-center">回答正确，继续下一题…</p>
            ) : (
              <>
                <p className="text-xs text-muted-foreground text-center">正确答案：{current.answer}</p>
                <button
                  onClick={next}
                  className="w-full mt-3 py-3 rounded-xl bg-primary text-white font-medium flex items-center justify-center gap-1"
                >
                  {index + 1 >= questions.length ? '查看结果' : '下一题'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background px-5 pt-12 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => navigate(`/book/${bookId}`)} className="p-2 -ml-2 rounded-lg hover-elevate">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-semibold">选择题测试</span>
      </div>

      <div className="bg-primary/10 rounded-2xl p-4 text-center">
        <p className="text-sm font-medium text-foreground">
          {book.name}
          {isJapanese ? ` · ${jpLevel.name}` : ' · 核心词'}
        </p>
        <p className="text-xs text-muted-foreground mt-1">共 {quizWords.length} 词可选，已“过”的词不参与选择题</p>
        <p className="text-xs text-muted-foreground mt-1">选对自动下一题；有剩余次数的减 1 次，没给过次数的直接判“过”</p>
      </div>

      <p className="text-sm font-medium mt-6 mb-2">测试模式</p>
      <div className="space-y-2">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`w-full p-4 rounded-xl border text-left ${
              mode === m.id ? 'border-primary bg-primary/5' : 'border-border bg-card'
            }`}
          >
            <p className="text-sm font-medium text-foreground">{m.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
          </button>
        ))}
      </div>

      <p className="text-sm font-medium mt-6 mb-2">题目数量</p>
      <div className="grid grid-cols-4 gap-2">
        {[10, 20, 30, 50].map((n) => (
          <button
            key={n}
            onClick={() => setCount(n)}
            className={`py-2.5 rounded-xl text-sm font-medium ${
              count === n ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            {n} 题
          </button>
        ))}
      </div>

      <button
        onClick={start}
        disabled={quizWords.length === 0}
        className="w-full mt-auto py-4 rounded-2xl bg-primary text-white font-semibold disabled:opacity-40"
      >
        {quizWords.length === 0 ? '这个词书已经全部“过”了' : '开始测试'}
      </button>
    </div>
  );
}

