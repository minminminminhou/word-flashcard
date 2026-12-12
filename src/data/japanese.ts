// 日语词书：一本词书内切换「入门 / N5 / N4 / N3 / N2 / N1」
import { JP_VOCAB_BY_LEVEL } from './japaneseWords';

export const JP_BOOK_ID = 'japanese';

const JP_COUNTS = {
  intro: 104,
  n5: JP_VOCAB_BY_LEVEL.n5?.length ?? 0,
  n4: JP_VOCAB_BY_LEVEL.n4?.length ?? 0,
  n3: JP_VOCAB_BY_LEVEL.n3?.length ?? 0,
  n2: JP_VOCAB_BY_LEVEL.n2?.length ?? 0,
  n1: JP_VOCAB_BY_LEVEL.n1?.length ?? 0,
} as const;

export interface JPLevel {
  id: 'intro' | 'n5' | 'n4' | 'n3' | 'n2' | 'n1';
  name: string;
  short: string;
  description: string;
  color: string;
  wordCount: number;
  exam: boolean;
}

export const JP_LEVELS: JPLevel[] = [
  {
    id: 'intro',
    name: '入门·五十音',
    short: '入门',
    description: '先认平假名、片假名和罗马音，再进 N5',
    color: '#8E7CC3',
    wordCount: JP_COUNTS.intro,
    exam: false,
  },
  {
    id: 'n5',
    name: 'JLPT N5',
    short: 'N5',
    description: '入门级：日常问候、数字、时间、基础名词和动词',
    color: '#52B788',
    wordCount: JP_COUNTS.n5,
    exam: true,
  },
  {
    id: 'n4',
    name: 'JLPT N4',
    short: 'N4',
    description: '基础级：生活场景、简单对话和常用表达',
    color: '#4EA8DE',
    wordCount: JP_COUNTS.n4,
    exam: true,
  },
  {
    id: 'n3',
    name: 'JLPT N3',
    short: 'N3',
    description: '进阶级：日常阅读、新闻标题和常见搭配',
    color: '#F0A202',
    wordCount: JP_COUNTS.n3,
    exam: true,
  },
  {
    id: 'n2',
    name: 'JLPT N2',
    short: 'N2',
    description: '中高级：工作、社会话题和抽象表达',
    color: '#E76F51',
    wordCount: JP_COUNTS.n2,
    exam: true,
  },
  {
    id: 'n1',
    name: 'JLPT N1',
    short: 'N1',
    description: '高级：报刊社论、文学和专业词汇',
    color: '#C44569',
    wordCount: JP_COUNTS.n1,
    exam: true,
  },
];

export const JP_TOTAL_WORD_COUNT = JP_LEVELS.reduce((sum, l) => sum + l.wordCount, 0);

export function getJPLevel(id: string): JPLevel {
  return JP_LEVELS.find((l) => l.id === id) ?? JP_LEVELS[0];
}
