// 词库数据层：从 cet4.ts / cet6.ts / kaoyan.ts 导入真实词汇，构建 IWord
import { CET4_RAW } from './cet4';
import { CET6_RAW } from './cet6';
import { KAOYAN_WORD_ORDER, KAOYAN_ONLY_RAW } from './kaoyan';
import { KAOYAN_BASIC_WORDS } from './kaoyanBasicWords';
import { KAOYAN_EXAM_DATA } from './kaoyanExamData';
import { KAOYAN_MEANING_FREQ } from './kaoyanMeaningFreq';
import { EXAM_DATA } from './examData';
import { WORD_IMAGES } from './wordImages';
import { IMAGE_HIDDEN } from './imageGate';
import { CONTENT_HIDDEN } from './contentSafety';
import { SAFE_OVERRIDE } from './safeOverride';
import { EXAM_EXAMPLES_V2 } from './examExamplesV2';
import { NEAR_WORDS_V2 } from './nearWordsV2';
import { WORD_RELATIONS } from './wordRelations';
import { WORD_COLLOCATIONS } from './wordCollocations';
import { WORD_RELATIONS_V3 } from './wordRelationsV3';
import { WORD_COLLOCATIONS_V3 } from './wordCollocationsV3';
import { OFFLINE_MEANING } from './offlineMeaning';
import { relationKeys } from '@/lib/glossary';
import { cleanMeaningText, cleanMeaningFrequencyMap } from './meaningClean';
import { JP_VOCAB_BY_LEVEL, type JPRawWord } from './japaneseWords';
import { JP_KANA_RAW } from './japaneseKana';
import { getJapaneseImage } from './japaneseImages';
import { JP_EXAM_DATA } from './japaneseExamData';

export interface ExamExample {
  sentence: string;
  translation: string;
  meaning: string;
  source?: string;
  url?: string;
}

export interface IWord {
  id: string;
  bookId: string;
  word: string;
  phonetic: string;
  translation: string;
  example: string;
  exampleTranslation: string;
  status: 'unlearned' | 'passed';
  reviewCount: number | null;
  stage: number;
  nextReview: string | null;
  lastReview: string | null;
  lapses: number;
  bookmarked: boolean;
  note: string;
  wrongCount: number;
  examCount: number;
  examExamples: ExamExample[];
  nearWords: string[];
  synonyms: string[];
  antonyms: string[];
  collocations: string[];
  meaningFrequencies: { [meaning: string]: number };
  frequency: 'high' | 'mid' | 'low' | 'none';
  emoji: string;
  image: string | null;
}

type RawWord = [string, string, string, string, string, string?];

interface BuildOptions {
  idPrefix?: string;
  japanese?: boolean;
  japaneseLevel?: string;
}

// 能给出中文释义的词：本地词书 + 离线词典补充 + 关系词离线释义表。
// 关系词（近义/反义/形近）只保留能查到释义的，避免点开是“暂无释义”。
const KNOWN_MEANING = new Set<string>();
for (const term of Object.keys(OFFLINE_MEANING)) KNOWN_MEANING.add(term.toLowerCase());
for (const r of [...CET4_RAW, ...CET6_RAW, ...KAOYAN_ONLY_RAW]) KNOWN_MEANING.add(r[0].trim().toLowerCase());

const hasMeaning = (term: string) => relationKeys(term).some((key) => KNOWN_MEANING.has(key));
const keepMeaning = (list: string[] | undefined) => (list || []).filter(hasMeaning);

// 基于词义关键词的emoji映射
const EMOJI_KEYWORDS: [string, string][] = [
  ['爱', '❤️'], ['喜欢', '😍'], ['快乐', '😊'], ['高兴', '😄'], ['开心', '😃'],
  ['悲伤', '😢'], ['难过', '😔'], ['痛苦', '😣'], ['愤怒', '😠'], ['生气', '😤'],
  ['害怕', '😨'], ['恐惧', '😱'], ['惊讶', '😲'], ['吃惊', '😮'], ['思考', '🤔'],
  ['学习', '📚'], ['学校', '🏫'], ['学生', '👨‍🎓'], ['老师', '👨‍🏫'], ['教育', '🎓'],
  ['书', '📖'], ['读', '📕'], ['写', '✍️'], ['字', '🔤'], ['语言', '🗣️'],
  ['水', '💧'], ['火', '🔥'], ['山', '⛰️'], ['海', '🌊'], ['河', '🏞️'],
  ['树', '🌳'], ['花', '🌸'], ['草', '🌱'], ['动物', '🐾'], ['鸟', '🐦'],
  ['狗', '🐕'], ['猫', '🐈'], ['鱼', '🐟'], ['马', '🐴'], ['牛', '🐄'],
  ['吃', '🍽️'], ['食物', '🍔'], ['饭', '🍚'], ['菜', '🥬'], ['肉', '🥩'],
  ['水果', '🍎'], ['苹果', '🍎'], ['香蕉', '🍌'], ['橙', '🍊'], ['葡萄', '🍇'],
  ['喝', '🥤'], ['饮料', '🧃'], ['水', '💧'], ['茶', '🍵'], ['咖啡', '☕'],
  ['酒', '🍷'], ['啤酒', '🍺'],
  ['家', '🏠'], ['房子', '🏡'], ['房间', '🚪'], ['床', '🛏️'], ['桌子', '🪑'],
  ['车', '🚗'], ['汽车', '🚙'], ['飞机', '✈️'], ['火车', '🚂'], ['船', '🚢'],
  ['路', '🛣️'], ['街', '🏙️'], ['城市', '🏙️'], ['国家', '🌍'], ['世界', '🌎'],
  ['钱', '💰'], ['银行', '🏦'], ['买', '🛒'], ['卖', '💵'], ['价格', '🏷️'],
  ['工作', '💼'], ['办公室', '🏢'], ['公司', '🏢'], ['生意', '📈'], ['商业', '📊'],
  ['医', '🏥'], ['医院', '🏥'], ['病', '🤒'], ['健康', '💪'], ['药', '💊'],
  ['音乐', '🎵'], ['歌', '🎤'], ['舞', '💃'], ['电影', '🎬'], ['游戏', '🎮'],
  ['运动', '⚽'], ['球', '🏀'], ['跑', '🏃'], ['游泳', '🏊'], ['健身', '🏋️'],
  ['时间', '⏰'], ['天', '📅'], ['年', '🗓️'], ['月', '🌙'], ['日', '☀️'],
  ['太阳', '☀️'], ['月亮', '🌙'], ['星', '⭐'], ['云', '☁️'], ['雨', '🌧️'],
  ['雪', '❄️'], ['风', '💨'], ['天气', '🌤️'], ['季节', '🍂'], ['春', '🌸'],
  ['夏', '☀️'], ['秋', '🍂'], ['冬', '❄️'],
  ['电脑', '💻'], ['手机', '📱'], ['网络', '🌐'], ['科技', '🔬'], ['机器', '🤖'],
  ['电', '⚡'], ['光', '💡'], ['声音', '🔊'], ['颜色', '🎨'], ['画', '🖼️'],
  ['朋友', '👫'], ['家人', '👨‍👩‍👧'], ['孩子', '👶'], ['男人', '👨'], ['女人', '👩'],
  ['人', '🧑'], ['身体', '🧍'], ['头', '🧠'], ['眼', '👁️'], ['耳', '👂'],
  ['手', '✋'], ['脚', '🦶'], ['心', '❤️'], ['脑', '🧠'],
  ['大', '🐘'], ['小', '🐜'], ['多', '📦'], ['少', '1️⃣'], ['长', '📏'],
  ['短', '📐'], ['高', '📊'], ['低', '📉'], ['快', '⚡'], ['慢', '🐢'],
  ['好', '👍'], ['坏', '👎'], ['对', '✅'], ['错', '❌'], ['是', '✔️'],
  ['不', '❌'], ['能', '💪'], ['会', '🎯'], ['要', '👉'], ['想', '💭'],
  ['说', '💬'], ['看', '👀'], ['听', '👂'], ['闻', '👃'], ['尝', '👅'],
  ['走', '🚶'], ['来', '↙️'], ['去', '↗️'], ['进', '⬇️'], ['出', '⬆️'],
  ['开', '🔓'], ['关', '🔒'], ['开始', '▶️'], ['结束', '⏹️'], ['停', '⏸️'],
  ['增加', '📈'], ['减少', '📉'], ['变化', '🔄'], ['相同', '🟰'], ['不同', '≠'],
  ['问题', '❓'], ['答案', '💡'], ['原因', '🔍'], ['结果', '🎯'], ['方法', '📋'],
  ['重要', '⭐'], ['简单', '🟢'], ['困难', '🔴'], ['容易', '🟢'], ['复杂', '🧩'],
];

function getEmoji(translation: string): string {
  for (const [keyword, emoji] of EMOJI_KEYWORDS) {
    if (translation.includes(keyword)) return emoji;
  }
  return '';
}

function getFrequency(examCount: number): 'high' | 'mid' | 'low' | 'none' {
  // 只按真题中真实出现的次数划分；没查到真题就不冒充"高频/低频"
  if (examCount >= 5) return 'high';
  if (examCount >= 2) return 'mid';
  if (examCount === 1) return 'low';
  return 'none';
}

const EMPTY_EXAM = {
  examCount: 0,
  examExamples: [] as ExamExample[],
  meaningFrequencies: {} as { [meaning: string]: number },
};

function buildWords(bookId: string, raw: RawWord[], options: BuildOptions = {}): IWord[] {
  const { idPrefix = bookId, japanese = false, japaneseLevel } = options;
  return raw.map((r, i) => {
    const key = `${bookId}:${r[0]}`;
    const lower = r[0].toLowerCase();
    const jpExam = japanese && japaneseLevel ? JP_EXAM_DATA[`${japaneseLevel}:${r[0]}`] : undefined;
    const exam = japanese
      ? (jpExam || EMPTY_EXAM)
      : bookId === 'kaoyan'
        ? (KAOYAN_EXAM_DATA[lower] || EMPTY_EXAM)
        : (EXAM_DATA[key] || EMPTY_EXAM);
    const examMeaningFrequencies = (exam as { meaningFrequencies?: { [meaning: string]: number } }).meaningFrequencies;
    const rawMeaningFrequencies = japanese
      ? {}
      : bookId === 'kaoyan'
        ? (KAOYAN_MEANING_FREQ[lower] || examMeaningFrequencies || {})
        : examMeaningFrequencies;
    const meaningFrequencies = cleanMeaningFrequencyMap(rawMeaningFrequencies);
    const v2Examples = japanese || bookId === 'kaoyan' ? [] : (EXAM_EXAMPLES_V2[key] || []);
    const translation = cleanMeaningText(r[2]);
    return {
      id: `${idPrefix}-${i}`,
      bookId,
      word: r[0],
      phonetic: r[1],
      translation,
      example: r[3],
      exampleTranslation: r[4],
      status: 'unlearned' as const,
      reviewCount: null,
      stage: 0,
      nextReview: null,
      lastReview: null,
      lapses: 0,
      bookmarked: false,
      note: '',
      wrongCount: 0,
      examCount: exam.examCount,
      examExamples: exam.examExamples.length > 0 ? exam.examExamples : v2Examples,
      nearWords: japanese ? [] : keepMeaning(NEAR_WORDS_V2[lower] || NEAR_WORDS_V2[r[0]] || []),
      synonyms: japanese ? [] : keepMeaning((WORD_RELATIONS_V3[lower]?.s || WORD_RELATIONS[lower]?.s) as string[] | undefined),
      antonyms: japanese ? [] : keepMeaning((WORD_RELATIONS_V3[lower]?.a || WORD_RELATIONS[lower]?.a) as string[] | undefined),
      collocations: japanese ? [] : (WORD_COLLOCATIONS_V3[lower] || WORD_COLLOCATIONS[lower] || WORD_COLLOCATIONS[r[0]] || []),
      meaningFrequencies: meaningFrequencies,
      frequency: getFrequency(exam.examCount),
      emoji: getEmoji(translation),
      // 日语优先复用英语词库已审核过的图；没有合适的就不显示。
      // 英语仍走原来的三重闸门：自动相关性、内容安全、人工放行。
      image: japanese
        ? getJapaneseImage(r[0], translation)
        : (((IMAGE_HIDDEN.has(lower) && !SAFE_OVERRIDE.has(lower)) || CONTENT_HIDDEN.has(lower)))
          ? null
          : (WORD_IMAGES[lower] || WORD_IMAGES[r[0]] || null),
    };
  });
}

// 考研词书：大纲里的词优先复用四六级原词条，只有四六级没有的才用 NETEM 数据补齐。
const CET_RAW_BY_LOWER = new Map<string, RawWord>();
for (const r of [...CET4_RAW, ...CET6_RAW]) {
  const key = r[0].toLowerCase();
  if (!CET_RAW_BY_LOWER.has(key)) CET_RAW_BY_LOWER.set(key, r);
}
const KAOYAN_ONLY_MAP = new Map<string, RawWord>();
for (const r of KAOYAN_ONLY_RAW) KAOYAN_ONLY_MAP.set(r[0].toLowerCase(), r);
const KAOYAN_RAW: RawWord[] = KAOYAN_WORD_ORDER.map((word) => {
  const key = word.toLowerCase();
  return CET_RAW_BY_LOWER.get(key) || KAOYAN_ONLY_MAP.get(key) || [key, '', '', '', ''];
});

// 按字母排列显示与学习顺序。CET6 词表后段有一批追加词（zone/zoo/zoom 之后
// 又接了 exotic、accomplish 等），不排序时"顺序"模式会从 z 跳回 e。
const byWordAlphabet = (a: { word: string }, b: { word: string }) =>
  a.word.localeCompare(b.word, 'en', { sensitivity: 'base' });

export const CET4_WORDS = buildWords('cet4', CET4_RAW).sort(byWordAlphabet);
export const CET6_WORDS = buildWords('cet6', CET6_RAW).sort(byWordAlphabet);
const KAOYAN_ALL_WORDS = buildWords('kaoyan', KAOYAN_RAW);
export const KAOYAN_HIDDEN_WORDS = KAOYAN_ALL_WORDS.filter((w) =>
  KAOYAN_BASIC_WORDS.has(w.word.toLowerCase()),
);
export const KAOYAN_WORDS = KAOYAN_ALL_WORDS
  // 保留原索引生成的 id，避免删基础词后已学进度错位
  .filter((w) => !KAOYAN_BASIC_WORDS.has(w.word.toLowerCase()))
  // 按字母排列显示与学习顺序，避免“顺序”模式实际是原始频率表的杂乱顺序
  .sort((a, b) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' }));

const JP_RAW_BY_LEVEL: { [level: string]: JPRawWord[] } = {
  intro: JP_KANA_RAW,
  ...JP_VOCAB_BY_LEVEL,
};

const japaneseWordsByLevel: { [level: string]: IWord[] } = {};
for (const level of ['intro', 'n5', 'n4', 'n3', 'n2', 'n1']) {
  japaneseWordsByLevel[level] = buildWords('japanese', JP_RAW_BY_LEVEL[level] || [], {
    idPrefix: `japanese-${level}`,
    japanese: true,
    japaneseLevel: level,
  });
}
export const JAPANESE_WORDS_BY_LEVEL = japaneseWordsByLevel;
export const JAPANESE_ALL_WORDS: IWord[] = Object.values(japaneseWordsByLevel).flat();

export const ALL_WORDS: IWord[] = [
  ...CET4_WORDS,
  ...CET6_WORDS,
  ...KAOYAN_WORDS,
  ...JAPANESE_ALL_WORDS,
];

export function buildWordsForBook(bookId: string, japaneseLevel = 'intro'): IWord[] {
  if (bookId === 'cet4') return CET4_WORDS;
  if (bookId === 'cet6') return CET6_WORDS;
  if (bookId === 'kaoyan') return KAOYAN_WORDS;
  if (bookId === 'japanese') return JAPANESE_WORDS_BY_LEVEL[japaneseLevel] || JAPANESE_WORDS_BY_LEVEL.intro || [];
  return [];
}
