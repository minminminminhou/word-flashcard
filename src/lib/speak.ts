// 单词发音：优先用在线词典音频，失败时退回系统语音。
// 英语走有道 type=2；日语走有道 le=jap，并且优先用假名读音，避免汉字读音请求失败。

let audioEl: HTMLAudioElement | null = null;
let fallbackToken = 0;

export interface SpeakOptions {
  lang?: 'en' | 'ja';
  reading?: string;
}

function getAudio(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.volume = 1;
  }
  return audioEl;
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && (typeof Audio !== 'undefined' || 'speechSynthesis' in window);
}

function youdaoUrl(word: string, lang: 'en' | 'ja'): string {
  const langParam = lang === 'ja' ? '&le=jap' : '&type=2';
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}${langParam}`;
}

function baiduUrl(word: string): string {
  return `https://fanyi.baidu.com/gettts?lan=en&text=${encodeURIComponent(word)}&spd=3&source=web`;
}

function speakWithSystem(word: string, rate = 1, lang: 'en' | 'ja' = 'en'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = lang === 'ja' ? 'ja-JP' : 'en-US';
    utter.rate = Math.min(2, Math.max(0.5, (lang === 'ja' ? 0.9 : 0.82) * rate));
    utter.pitch = 1;

    const pickVoice = () => {
      const voices = synth.getVoices();
      const preferred =
        lang === 'ja'
          ? (voices.find((v) => v.lang === 'ja-JP' && /kyoko|otoya|nanami|haruka|google/i.test(v.name)) ||
             voices.find((v) => v.lang === 'ja-JP') ||
             voices.find((v) => v.lang.toLowerCase().startsWith('ja')))
          : (voices.find((v) => v.lang === 'en-US' && /google|samantha|aria|jenny|zira/i.test(v.name)) ||
             voices.find((v) => v.lang === 'en-US') ||
             voices.find((v) => v.lang.toLowerCase().startsWith('en')));
      if (preferred) utter.voice = preferred;
      synth.speak(utter);
    };

    // 部分浏览器首次调用时 voices 还是空数组，等 voiceschanged 再播。
    if (synth.getVoices().length === 0) {
      let started = false;
      const start = () => {
        if (started) return;
        started = true;
        synth.removeEventListener('voiceschanged', start);
        pickVoice();
      };
      synth.addEventListener('voiceschanged', start);
      setTimeout(start, 600);
    } else {
      pickVoice();
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * 播放单词发音。
 * rate：语速倍率，1 为正常，速刷 1 秒档传 1.5。
 * 日语传 { lang: 'ja', reading: 假名 }，文本优先用假名，在线音频用 le=jap。
 * 返回 true 表示已发起播放（在线音频或系统语音至少有一个可用）。
 */
export function speakWord(word: string, rate = 1, options: SpeakOptions = {}): boolean {
  const lang = options.lang ?? 'en';
  const requested = lang === 'ja' ? (options.reading || word) : word || '';
  // 入门五十音的 phonetic 是罗马音（te/wo），日语 TTS 应读假名本身；汉字词仍用假名读音。
  const kanaFallback =
    lang === 'ja' && options.reading && /^[A-Za-z\s().-]+$/.test(options.reading) && /[\u3040-\u30ff]/.test(word)
      ? word.replace(/^[〜～]/, '')
      : requested;
  const text = kanaFallback.trim();
  if (!text || typeof window === 'undefined') return false;

  const playbackRate = Math.min(2, Math.max(0.5, rate));
  const token = ++fallbackToken;

  const fallback = () => {
    if (token !== fallbackToken) return;
    speakWithSystem(text, playbackRate, lang);
  };

  try {
    const audio = getAudio();
    audio.pause();
    audio.currentTime = 0;
    audio.playbackRate = playbackRate;

    let baiduStarted = false;
    const tryBaidu = () => {
      if (token !== fallbackToken || baiduStarted) return;
      if (lang === 'ja') {
        // 百度日语 TTS 对普通请求返回 502，不浪费一次请求，直接系统语音。
        fallback();
        return;
      }
      baiduStarted = true;
      audio.onerror = fallback;
      audio.src = baiduUrl(text);
      const retry = audio.play();
      if (retry && typeof retry.catch === 'function') {
        retry.catch(fallback);
      }
    };

    audio.onerror = tryBaidu;
    audio.src = youdaoUrl(text, lang);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(tryBaidu);
    }
    return true;
  } catch {
    return speakWithSystem(text, playbackRate, lang);
  }
}
