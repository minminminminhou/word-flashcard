// 离线释义总表：本地词书 + 词典补充 + 关系词表，三处合并成同一个查询源。
// 关系词/词书外词只要这里查得到就展示，查不到的一律不进入关系词条，避免“暂无释义”。
import { RELATION_GLOSSARY } from './relationGlossary';
import { DICT_EXTRA_MEANINGS } from './dictExtraMeanings';
import { CET4_RAW } from './cet4';
import { CET6_RAW } from './cet6';
import { KAOYAN_ONLY_RAW } from './kaoyan';

export const OFFLINE_MEANING: Record<string, string> = {
  ...RELATION_GLOSSARY,
  ...DICT_EXTRA_MEANINGS,
};

for (const r of [...CET4_RAW, ...CET6_RAW, ...KAOYAN_ONLY_RAW]) {
  const key = r[0].trim().toLowerCase();
  const meaning = (r[2] || '').trim();
  // 词书释义只在补充表没有时兜底，避免覆盖更完整的词典释义
  if (!OFFLINE_MEANING[key] && meaning) OFFLINE_MEANING[key] = meaning;
}
