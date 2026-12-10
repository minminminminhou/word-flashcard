// 词库释义清洗：拆分词性分组，去掉重复义项，保留括号里的限定语。
// 只处理数据展示，不会改变单词、真题或学习进度。

const POS_TAG_RE =
  /^\s*((?:(?:n|v|vt|vi|adj|adv|prep|conj|pron|num|art|aux|int|abbr)(?:\s*\.\s*\/\s*(?:n|v|vt|vi|adj|adv))*)\s*\.)\s*/i;

type ParsedToken = { pos: string; body: string };

function splitTopLevel(value: string, separators: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if ('(（[【'.includes(char)) depth += 1;
    else if (')）]】'.includes(char)) depth = Math.max(0, depth - 1);
    else if (depth === 0 && separators.includes(char)) {
      result.push(value.slice(start, i));
      start = i + 1;
    }
  }
  result.push(value.slice(start));
  return result;
}

function parseToken(value: string): ParsedToken {
  const match = value.match(POS_TAG_RE);
  if (!match) return { pos: '', body: value.trim() };
  return {
    pos: match[1].replace(/\s+/g, '').toLowerCase(),
    body: value.slice(match[0].length).trim(),
  };
}

function meaningKey(value: string): string {
  return value
    .replace(/[，,。；;、\s]/g, '')
    .replace(/[（）()【】\[\]]/g, '')
    .replace(/的$/, '')
    .trim()
    .toLowerCase();
}

function cleanClause(clause: string): string {
  const rawTokens = splitTopLevel(clause, '，,、').map((s) => s.trim()).filter(Boolean);
  if (rawTokens.length === 0) return '';

  const groups: { pos: string; items: string[]; seen: Set<string> }[] = [];
  const seenKeys = new Map<string, Set<string>>();
  let inheritedPos = '';

  for (const raw of rawTokens) {
    const parsed = parseToken(raw);
    if (parsed.pos) inheritedPos = parsed.pos;
    const groupPos = parsed.pos || inheritedPos;
    if (!parsed.body) continue;

    const key = meaningKey(parsed.body);
    if (!key) continue;
    const knownPositions = seenKeys.get(key);
    if (knownPositions) {
      // 有明确词性时，同形释义可以按不同词性各留一次；
      // 没有词性、只是继承上一个词性的，视为重复片段直接去掉。
      if (!parsed.pos || knownPositions.has(groupPos)) continue;
    }

    let group = groups.find((g) => g.pos === groupPos);
    if (!group) {
      group = { pos: groupPos, items: [], seen: new Set() };
      groups.push(group);
    }
    group.seen.add(key);
    group.items.push(parsed.body);
    if (!knownPositions) seenKeys.set(key, new Set([groupPos]));
    else knownPositions.add(groupPos);
  }

  const compacted: { pos: string; items: string[] }[] = [];
  for (const group of groups) {
    if (group.items.length === 0) continue;
    const existing = compacted.find(
      (other) =>
        other.items.length === group.items.length &&
        other.items.every((item, index) => item === group.items[index]),
    );
    if (existing) {
      if (group.pos && !existing.pos.split('/').includes(group.pos)) {
        existing.pos = existing.pos ? `${existing.pos}/${group.pos}` : group.pos;
      }
    } else {
      compacted.push({ pos: group.pos, items: group.items });
    }
  }

  return compacted
    .map((g) => `${g.pos ? `${g.pos} ` : ''}${g.items.join('，')}`)
    .join('；');
}

export function meaningTokenKey(value: string): string {
  return meaningKey(stripMeaningPos(value));
}

export function stripMeaningPos(value: string): string {
  const match = value.match(POS_TAG_RE);
  return match ? value.slice(match[0].length).trim() : value.trim();
}

/**
 * 例：`adj. 可耻的，丢脸的，可耻的，丢脸的` -> `adj. 可耻的，丢脸的`
 * 多词性按 `n. / v. / adj.` 分组，不把不同词性的同形释义误删。
 */
export function cleanMeaningText(value: string): string {
  if (!value) return '';
  const normalized = value
    .replace(/[；;]+/g, '；')
    .replace(/[，,]+/g, '，')
    .replace(/、+/g, '、')
    .trim();
  if (!normalized) return '';

  const clauses = splitTopLevel(normalized, '；;')
    .map((s) => s.trim())
    .filter(Boolean);
  const seenClauses = new Set<string>();
  const cleanedClauses: string[] = [];

  for (const clause of clauses) {
    const cleaned = cleanClause(clause);
    if (!cleaned) continue;
    const key = cleaned.replace(/[，,。；;、\s]/g, '').toLowerCase();
    if (seenClauses.has(key)) continue;
    seenClauses.add(key);
    cleanedClauses.push(cleaned);
  }

  const merged: { pos: string; body: string }[] = [];
  for (const clause of cleanedClauses) {
    for (const part of clause.split(/[；;]/).map((s) => s.trim()).filter(Boolean)) {
      const match = part.match(POS_TAG_RE);
      const pos = match ? match[1].replace(/\s+/g, '').toLowerCase() : '';
      const body = match ? part.slice(match[0].length).trim() : part;
      if (!body) continue;
      const key = meaningKey(body);
      const existing = merged.find((item) => meaningKey(item.body) === key);
      if (!existing) {
        merged.push({ pos, body });
      } else if (existing.pos && pos && !existing.pos.split('/').includes(pos)) {
        existing.pos = `${existing.pos}/${pos}`.replace(/\s*\/\s*/g, '/');
      }
    }
  }

  return merged
    .map((g) => `${g.pos ? `${g.pos} ` : ''}${g.body}`)
    .join('；');
}

export function cleanMeaningFrequencyMap(
  map: { [meaning: string]: number } | undefined,
): { [meaning: string]: number } {
  if (!map) return {};
  const result: { [meaning: string]: number } = {};
  for (const [meaning, count] of Object.entries(map)) {
    const cleaned = cleanMeaningText(meaning);
    if (!cleaned || count <= 0) continue;
    result[cleaned] = Math.max(result[cleaned] || 0, count);
  }
  return result;
}
