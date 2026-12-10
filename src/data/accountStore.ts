// 本机账号系统：多账号数据隔离 + 游客数据并入账号
// 说明：纯本地账号，不需要服务器；QQ/微信/手机号验证码登录需要服务端支持，尚未接入。
export interface Account {
  id: string;
  name: string;
  phone: string;
  pwdHash: string;
  createdAt: number;
}

const ACC_KEY = 'vocabulary-app:accounts';
const CUR_KEY = 'vocabulary-app:current-user';
const NS = 'vocabulary-app';
const LEGACY_PROGRESS_KEY = `${NS}:progress`;
const LEGACY_DAILY_KEY = `${NS}:daily-records`;

export function hashPwd(pwd: string): string {
  let h = 2166136261;
  for (let i = 0; i < pwd.length; i++) {
    h ^= pwd.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let g = 5381;
  for (let i = 0; i < pwd.length; i++) {
    g = ((g << 5) + g) ^ pwd.charCodeAt(i);
  }
  return (h >>> 0).toString(36) + '-' + (g >>> 0).toString(36);
}

export function loadAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACC_KEY);
    return raw ? (JSON.parse(raw) as Account[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(list: Account[]) {
  try {
    localStorage.setItem(ACC_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function getCurrentUser(): Account | null {
  try {
    const id = localStorage.getItem(CUR_KEY);
    if (!id) return null;
    return loadAccounts().find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export function dataKeys(uid: string | null) {
  const tag = uid || 'guest';
  return {
    progress: `${NS}:progress:${tag}`,
    daily: `${NS}:daily-records:${tag}`,
    progressBackup: `${NS}:progress:${tag}:backup`,
    dailyBackup: `${NS}:daily-records:${tag}:backup`,
    progressLastGood: `${NS}:progress:${tag}:last-known-good`,
    dailyLastGood: `${NS}:daily-records:${tag}:last-known-good`,
  };
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, val: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* ignore */
  }
}

/**
 * 1.3.9 引入账号命名空间时，旧版数据仍在 `vocabulary-app:progress`。
 * 这里在每次载入前做一次无损合并，避免新版本看起来“把数据删了”。
 * 旧键保留不删，作为最后一道恢复来源。
 */
export function migrateLegacyStorage(uid: string | null): boolean {
  const target = dataKeys(uid);
  let changed = false;

  try {
    const legacyRaw = localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Record<string, Record<string, unknown>>;
      if (legacy && typeof legacy === 'object' && Object.keys(legacy).length > 0) {
        const current = readJSON<Record<string, Record<string, unknown>>>(target.progress, {});
        // 迁移前先保留一份当前数据，防止合并逻辑出错
        if (Object.keys(current).length > 0) writeJSON(target.progressBackup, current);
        const merged: Record<string, Record<string, unknown>> = { ...current };
        for (const key of Object.keys(legacy)) {
          const a = current[key];
          const b = legacy[key];
          if (!a) {
            merged[key] = b;
            changed = true;
            continue;
          }
          const at = typeof a.lastReview === 'string' ? Date.parse(a.lastReview) : -1;
          const bt = typeof b?.lastReview === 'string' ? Date.parse(b.lastReview as string) : -1;
          if (bt > at) {
            merged[key] = b;
            changed = true;
          }
        }
        if (changed) writeJSON(target.progress, merged);
      }
    }
  } catch {
    /* 旧数据损坏时不影响新数据读取 */
  }

  try {
    const legacyRaw = localStorage.getItem(LEGACY_DAILY_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Record<string, number>[];
      if (Array.isArray(legacy) && legacy.length > 0) {
        const current = readJSON<Record<string, number>[]>(target.daily, []);
        if (current.length > 0) writeJSON(target.dailyBackup, current);
        const byDate: Record<string, Record<string, unknown>> = {};
        for (const r of [...current, ...legacy]) {
          const date = String(r.date);
          const cur = byDate[date] as Record<string, unknown> | undefined;
          if (!cur) {
            byDate[date] = r;
          } else {
            byDate[date] = {
              date,
              learned: Math.max(Number(cur.learned) || 0, Number(r.learned) || 0),
              passed: Math.max(Number(cur.passed) || 0, Number(r.passed) || 0),
              reviewed: Math.max(Number(cur.reviewed) || 0, Number(r.reviewed) || 0),
            };
          }
        }
        const merged = Object.values(byDate) as Record<string, number>[];
        if (merged.length !== current.length) changed = true;
        writeJSON(target.daily, merged);
      }
    }
  } catch {
    /* ignore */
  }

  return changed;
}

/** 把游客（未登录）进度并入指定账号：同词取最近复习的一条，每日记录按日期取最大 */
export function mergeGuestInto(uid: string) {
  const guest = dataKeys(null);
  const target = dataKeys(uid);
  const gp = readJSON<Record<string, Record<string, unknown>>>(guest.progress, {});
  const tp = readJSON<Record<string, Record<string, unknown>>>(target.progress, {});
  const merged: Record<string, Record<string, unknown>> = { ...tp };
  // 合并前先留一份账号原数据，防止登录时把已有进度覆盖坏
  if (Object.keys(tp).length > 0) writeJSON(target.progressBackup, tp);
  for (const key of Object.keys(gp)) {
    const a = tp[key];
    if (!a) {
      merged[key] = gp[key];
      continue;
    }
    const at = typeof a.lastReview === 'string' ? Date.parse(a.lastReview) : -1;
    const gt = typeof gp[key].lastReview === 'string' ? Date.parse(gp[key].lastReview as string) : -1;
    merged[key] = gt > at ? gp[key] : a;
  }
  writeJSON(target.progress, merged);

  const gd = readJSON<Record<string, number>[]>(guest.daily, []);
  const td = readJSON<Record<string, number>[]>(target.daily, []);
  if (td.length > 0) writeJSON(target.dailyBackup, td);
  const byDate: Record<string, Record<string, unknown>> = {};
  for (const r of [...td, ...gd]) {
    const date = String(r.date);
    const cur = byDate[date];
    if (!cur) {
      byDate[date] = r;
    } else {
      byDate[date] = {
        date,
        learned: Math.max(Number(cur.learned) || 0, Number(r.learned) || 0),
        passed: Math.max(Number(cur.passed) || 0, Number(r.passed) || 0),
        reviewed: Math.max(Number(cur.reviewed) || 0, Number(r.reviewed) || 0),
      };
    }
  }
  writeJSON(target.daily, Object.values(byDate));
}

export function registerAccount(name: string, phone: string, pwd: string): { ok: boolean; msg: string } {
  const list = loadAccounts();
  if (!/^1\d{10}$/.test(phone)) return { ok: false, msg: '手机号要 11 位，1 开头' };
  if (pwd.length < 6) return { ok: false, msg: '密码至少 6 位' };
  if (!name.trim()) return { ok: false, msg: '填个昵称' };
  if (list.some((a) => a.phone === phone)) return { ok: false, msg: '这个手机号已注册，直接登录即可' };
  const acc: Account = {
    id: 'u' + Date.now().toString(36),
    name: name.trim(),
    phone,
    pwdHash: hashPwd(pwd),
    createdAt: Date.now(),
  };
  saveAccounts([...list, acc]);
  try {
    localStorage.setItem(CUR_KEY, acc.id);
  } catch {
    /* ignore */
  }
  mergeGuestInto(acc.id);
  notifyAccountChanged();
  return { ok: true, msg: '注册成功，这台设备上的游客进度已并入账号' };
}

export function loginAccount(phone: string, pwd: string): { ok: boolean; msg: string } {
  const acc = loadAccounts().find((a) => a.phone === phone);
  if (!acc) return { ok: false, msg: '这个手机号还没注册' };
  if (acc.pwdHash !== hashPwd(pwd)) return { ok: false, msg: '密码不对' };
  try {
    localStorage.setItem(CUR_KEY, acc.id);
  } catch {
    /* ignore */
  }
  mergeGuestInto(acc.id);
  notifyAccountChanged();
  return { ok: true, msg: '登录成功，进度已切到你的账号' };
}

export function logoutAccount() {
  try {
    localStorage.removeItem(CUR_KEY);
  } catch {
    /* ignore */
  }
  notifyAccountChanged();
}

export function notifyAccountChanged() {
  try {
    window.dispatchEvent(new Event('account-changed'));
  } catch {
    /* ignore */
  }
}
