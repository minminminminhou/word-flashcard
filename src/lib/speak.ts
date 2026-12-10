// 单词发音：优先用在线词典音频，失败时退回系统语音。
// 这样即使电脑/手机没有安装英文语音包，也能听到标准发音。

let audioEl: HTMLAudioElement | null = null;
let fallbackToken = 0;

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

function youdaoUrl(word: string): string {
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;
}

function baiduUrl(word: string): string {
  return `https://fanyi.baidu.com/gettts?lan=en&text=${encodeURIComponent(word)}&spd=3&source=web`;
}

function speakWithSystem(word: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = 'en-US';
    utter.rate = 0.82;
    utter.pitch = 1;

    const pickVoice = () => {
      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => v.lang === 'en-US' && /google|samantha|aria|jenny|zira/i.test(v.name)) ||
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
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
 * 返回 true 表示已发起播放（在线音频或系统语音至少有一个可用）。
 */
export function speakWord(word: string): boolean {
  const text = (word || '').trim();
  if (!text || typeof window === 'undefined') return false;

  const token = ++fallbackToken;

  const fallback = () => {
    if (token !== fallbackToken) return;
    speakWithSystem(text);
  };

  try {
    const audio = getAudio();
    audio.pause();
    audio.currentTime = 0;

    let baiduStarted = false;
    const tryBaidu = () => {
      if (token !== fallbackToken || baiduStarted) return;
      baiduStarted = true;
      audio.onerror = fallback;
      audio.src = baiduUrl(text);
      const retry = audio.play();
      if (retry && typeof retry.catch === 'function') {
        retry.catch(fallback);
      }
    };

    audio.onerror = tryBaidu;
    audio.src = youdaoUrl(text);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(tryBaidu);
    }
    return true;
  } catch {
    return speakWithSystem(text);
  }
}
