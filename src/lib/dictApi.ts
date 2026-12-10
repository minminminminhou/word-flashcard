// 词典查询：网页/桌面走本地 /api/dict 代理；Android APK 里没有 Node 服务，
// 改用 Capacitor 原生 HTTP 直连有道，绕过 WebView 的 CORS 限制。
export interface DictEntry {
  word: string;
  phonetic: string;
  translation: string;
  source: string;
}

const cache = new Map<string, DictEntry | null>();

function isNativeApp(): boolean {
  const cap = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}

function parseYoudao(payload: unknown, fallbackWord: string): DictEntry | null {
  const data = payload as { data?: { entries?: Array<{ entry?: string; explain?: string }> } };
  const entries = data?.data?.entries || [];
  const key = fallbackWord.trim().toLowerCase();
  const hit = entries.find((item) => String(item.entry || '').toLowerCase() === key) || entries[0];
  const translation = String(hit?.explain || '').replace(/\s+/g, ' ').trim();
  if (!translation) return null;
  return {
    word: String(hit?.entry || fallbackWord),
    phonetic: '',
    translation,
    source: 'youdao',
  };
}

export async function lookupDict(rawWord: string): Promise<DictEntry | null> {
  const word = rawWord.trim();
  if (!word) return null;
  const key = word.toLowerCase();
  if (cache.has(key)) return cache.get(key) ?? null;

  let result: DictEntry | null = null;

  if (isNativeApp()) {
    try {
      const { CapacitorHttp } = await import('@capacitor/core');
      const url = `https://dict.youdao.com/suggest?num=1&ver=3.0&doctype=json&cache=false&le=en&q=${encodeURIComponent(key)}`;
      const response = await CapacitorHttp.get({
        url,
        headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36' },
        connectTimeout: 8000,
        readTimeout: 8000,
      });
      const payload = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
      result = parseYoudao(payload, word);
    } catch {
      result = null;
    }
  }

  if (!result) {
    try {
      const response = await fetch(`/api/dict?word=${encodeURIComponent(word)}`);
      if (response.ok) result = (await response.json()) as DictEntry;
    } catch {
      result = null;
    }
  }

  cache.set(key, result);
  return result;
}
