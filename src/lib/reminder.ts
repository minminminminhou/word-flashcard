const REMINDER_KEY = 'vocabulary-app:reminder';
const LAST_FIRED_KEY = 'vocabulary-app:reminder-last';

interface ReminderConfig {
  enabled: boolean;
  time: string;
}

function readConfig(): ReminderConfig | null {
  try {
    const raw = localStorage.getItem(REMINDER_KEY);
    return raw ? (JSON.parse(raw) as ReminderConfig) : null;
  } catch {
    return null;
  }
}

function todayStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function currentHHMM(d = new Date()): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const result = await Notification.requestPermission();
    return result === 'granted';
  } catch {
    return false;
  }
}

export async function showNotification(title: string, body: string): Promise<boolean> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.showNotification(title, {
        body,
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'vocab-daily-reminder',
      });
      return true;
    }
    new Notification(title, { body, icon: './icon-192.png' });
    return true;
  } catch {
    return false;
  }
}

async function check(): Promise<void> {
  const cfg = readConfig();
  if (!cfg?.enabled || !cfg.time) return;
  if (currentHHMM() !== cfg.time) return;
  if (localStorage.getItem(LAST_FIRED_KEY) === todayStr()) return;
  if (Notification.permission !== 'granted') return;
  const ok = await showNotification('该背单词了', '今天的单词还没背完，打开单词速记继续打卡。');
  if (ok) localStorage.setItem(LAST_FIRED_KEY, todayStr());
}

let timer: ReturnType<typeof setInterval> | null = null;

export function initReminder(): void {
  if (timer !== null) return;
  // 每分钟检查一次；只在 App 存活时生效
  timer = setInterval(() => {
    void check();
  }, 60_000);
  void check();
}
