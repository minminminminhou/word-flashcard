import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, FileText, Volume2 } from 'lucide-react';
import SwipeCards from '@/components/SwipeCards';
import { KAOYAN_HIDDEN_WORDS, type IWord } from '@/data/wordPool';
import { speakWord } from '@/lib/speak';
import { lookupDict } from '@/lib/dictApi';
import { DICT_EXTRA_MEANINGS } from '@/data/dictExtraMeanings';
import { lookupGlossary } from '@/lib/glossary';
import { cleanMeaningText, meaningTokenKey, stripMeaningPos } from '@/data/meaningClean';

interface DictResult {
  word: string;
  phonetic: string;
  translation: string;
}

/**
 * 关系词详情页：词不在任何当前词书里，也能从关系词小方片点进来看到独立释义。
 * 只做“查词”，不写入任何词书的复习进度，避免把书外语偷偷塞进学习队列。
 */
export default function ExternalWordPage() {
  const { word = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const decodedWord = decodeURIComponent(word).trim();

  const hiddenEntry = useMemo<IWord | null>(() => {
    const key = decodedWord.toLowerCase();
    return KAOYAN_HIDDEN_WORDS.find((w) => w.word.toLowerCase() === key) ?? null;
  }, [decodedWord]);

  const [dict, setDict] = useState<DictResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const glossary = useMemo(() => lookupGlossary(decodedWord), [decodedWord]);

  useEffect(() => {
    if (hiddenEntry) return;
    // 内置离线释义优先：有就直接显示，不再等网络
    if (glossary) {
      setDict({ word: decodedWord, phonetic: '', translation: glossary });
      setFailed(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    lookupDict(decodedWord)
      .then((data) => {
        if (cancelled) return;
        if (data?.translation) setDict(data);
        else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [decodedWord, hiddenEntry, glossary]);

  const fromParam = new URLSearchParams(location.search);
  const returnTo = fromParam.get('returnTo');

  const goBack = () => {
    if (returnTo) {
      navigate(decodeURIComponent(returnTo), { replace: true });
      return;
    }
    navigate('/', { replace: true });
  };

  const displayWord = hiddenEntry?.word || dict?.word || decodedWord;
  const phonetic = hiddenEntry?.phonetic || dict?.phonetic || '';
  const baseTranslation = cleanMeaningText(hiddenEntry?.translation || dict?.translation || '');
  const bundledExtra = cleanMeaningText(DICT_EXTRA_MEANINGS[displayWord.toLowerCase()] || '');
  const baseLines = baseTranslation
    .split(/[；;]/)
    .map((m) => m.replace(/<[^>]+>/g, '').replace(/【名】.*$/, '').trim())
    .filter(Boolean);
  const seenMeaningTokens = new Set(
    baseLines.flatMap((line) => line.split(/[，,、]/)).map(meaningTokenKey).filter(Boolean),
  );
  const extraLines = bundledExtra
    .split(/[；;]/)
    .map((line) => {
      const pos = line.match(/^(?:n|v|vt|vi|adj|adv|prep|conj|pron|num|art|aux|int|abbr)\.\s*/i)?.[0] || '';
      const kept = line
        .split(/[，,、]/)
        .map((token) => stripMeaningPos(token.replace(/<[^>]+>/g, '').replace(/【名】.*$/, '').trim()))
        .filter((token) => {
          const key = meaningTokenKey(token);
          if (!key || seenMeaningTokens.has(key)) return false;
          seenMeaningTokens.add(key);
          return true;
        });
      return kept.length > 0 ? `${pos}${kept.join('，')}` : '';
    })
    .filter(Boolean);
  const allMeanings = [...new Set([...baseLines, ...extraLines])];
  const translation = allMeanings.join('；');
  const examCount = hiddenEntry?.examCount ?? 0;
  const examples = [...(hiddenEntry?.examExamples ?? [])].sort((a, b) => {
    const year = (s?: string) => Number((s || '').match(/(20\d{2})/)?.[1] || 0);
    return year(b.source) - year(a.source);
  });
  const [examIndex, setExamIndex] = useState(0);
  useEffect(() => setExamIndex(0), [decodedWord]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <button onClick={goBack} className="p-2 -ml-2 hover-elevate rounded-lg" aria-label="返回">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-xs text-muted-foreground">关系词详情</span>
        <div className="w-9" />
      </div>

      <div className="flex-1 px-5 py-4 overflow-y-auto">
        <div className="bg-card rounded-2xl border border-border p-6 text-center">
          <h1 className="text-4xl font-bold text-foreground break-all">{displayWord}</h1>
          {(phonetic || translation) && (
            <div className="flex items-center justify-center gap-2 mt-3">
              {phonetic && <span className="text-muted-foreground text-sm">{phonetic}</span>}
              <button onClick={() => speakWord(displayWord)} className="p-1.5 rounded-full hover:bg-muted">
                <Volume2 className="w-4 h-4 text-primary" />
              </button>
            </div>
          )}
          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-block text-xs bg-muted text-muted-foreground px-3 py-1 rounded-full">词书外</span>
            {examCount > 0 && (
              <span className="inline-block text-xs bg-info/15 text-info px-3 py-1 rounded-full">
                考研真题 {examCount} 次
              </span>
            )}
            {dict && !hiddenEntry && (
              <span className="inline-block text-xs bg-info/15 text-info px-3 py-1 rounded-full">网络释义</span>
            )}
          </div>
        </div>

        {translation ? (
          <div className="bg-card rounded-2xl border border-border p-4 mt-3">
            <div className="flex items-center gap-1.5 text-primary mb-2.5">
              <BookOpen className="w-4 h-4" />
              <span className="text-xs font-semibold">释义</span>
            </div>
            <div className="space-y-1.5">
              {translation.split(/[；;]/).filter(Boolean).map((meaning, i) => (
                <p key={i} className="text-base text-foreground leading-relaxed">{meaning.trim()}</p>
              ))}
            </div>
          </div>
        ) : loading ? (
          <p className="text-center text-sm text-muted-foreground mt-8">正在查词…</p>
        ) : failed ? (
          <p className="text-center text-sm text-muted-foreground mt-8">暂时查不到释义，请确认网络后再试。</p>
        ) : null}

        {examples.length > 0 && (
          <div className="bg-card rounded-2xl border border-border p-4 mt-3">
            <div className="flex items-center gap-1.5 text-primary mb-2.5">
              <FileText className="w-4 h-4" />
              <span className="text-xs font-semibold">真题记录</span>
            </div>
            {examples.length > 1 ? (
              <SwipeCards
                index={examIndex}
                count={examples.length}
                onIndexChange={setExamIndex}
                hint={(i, n) => `左右滑动看 ${i + 1} / ${n}`}
              >
                {examples.map((ex, i) => (
                  <div key={i} className="h-full bg-muted/35 rounded-xl p-3 border border-border/60">
                    <ExamCard ex={ex} />
                  </div>
                ))}
              </SwipeCards>
            ) : (
              <div className="bg-muted/35 rounded-xl p-3 border border-border/60">
                <ExamCard ex={examples[0]} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ExamCard({ ex }: { ex: { source?: string; sentence: string; translation: string } }) {
  return (
    <>
      {ex.source && <p className="text-[10px] text-muted-foreground/70 mb-1">{ex.source}</p>}
      <p className="text-sm text-foreground/85 italic leading-relaxed break-words">"{ex.sentence}"</p>
      {ex.translation ? <p className="text-xs text-muted-foreground mt-1.5 break-words">{ex.translation}</p> : <p className="text-xs text-muted-foreground/60 mt-1.5">这句暂缺译文</p>}
    </>
  );
}
