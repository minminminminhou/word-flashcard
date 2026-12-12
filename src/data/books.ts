// EXPORTS: IBook{id,name,description,color,category,wordLevel,wordCount}, BOOK_CATEGORIES, BOOKS
import { JP_BOOK_ID, JP_TOTAL_WORD_COUNT } from './japanese';

export interface IBook {
  id: string;
  name: string;
  description: string;
  color: string;
  category: string;
  wordLevel: number;
  wordCount: number;
}

export const BOOK_CATEGORIES = [
  { id: 'college', name: '大学', color: '#1FA971' },
  { id: 'postgrad', name: '考研', color: '#E0703A' },
  { id: 'japanese', name: '日语', color: '#C44569' },
];

export const BOOKS: IBook[] = [
  {
    id: 'cet4',
    name: '大学英语四级',
    description: 'CET-4 核心词汇',
    color: '#1FA971',
    category: 'college',
    wordLevel: 4,
    wordCount: 3873,
  },
  {
    id: 'cet6',
    name: '大学英语六级',
    description: 'CET-6 核心词汇',
    color: '#4F7CDF',
    category: 'college',
    wordLevel: 5,
    wordCount: 5003,
  },
  {
    id: 'kaoyan',
    name: '考研单词书',
    description: '考研词书 4,555（已剔除入门级基础词）+ 2016—2026 真题频次',
    color: '#E0703A',
    category: 'postgrad',
    wordLevel: 6,
    wordCount: 4555,
  },
  {
    id: JP_BOOK_ID,
    name: '日语 JLPT',
    description: '入门五十音 + N5—N1 过级词汇，书内直接切换级别',
    color: '#C44569',
    category: 'japanese',
    wordLevel: 5,
    wordCount: JP_TOTAL_WORD_COUNT,
  },
];
