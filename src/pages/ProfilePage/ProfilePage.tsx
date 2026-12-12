import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, Bell, Target, HelpCircle, Info, ChevronRight, Trash2, Flame,
  Check, Moon, Sun, Monitor, BarChart3, SpellCheck, Download, Upload, Database,
} from 'lucide-react';
import { useWordStore } from '@/hooks/useWordStore';
import { dataKeys, getCurrentUser } from '@/data/accountStore';
import { useTheme } from '@/components/ThemeProvider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { requestNotificationPermission, showNotification, notificationsSupported } from '@/lib/reminder';
import { buildBackupText, restoreBackupText, copyText, readClipboardText } from '@/lib/backup';
import { toast } from 'sonner';

const DAILY_KEY = 'vocabulary-app:daily-goal';
const REMINDER_KEY = 'vocabulary-app:reminder';

function getDailyGoal(): number {
  try {
    return parseInt(localStorage.getItem(DAILY_KEY) || '20', 10);
  } catch {
    return 20;
  }
}

function getReminder(): { enabled: boolean; time: string } {
  try {
    const raw = localStorage.getItem(REMINDER_KEY);
    return raw ? JSON.parse(raw) : { enabled: false, time: '20:00' };
  } catch {
    return { enabled: false, time: '20:00' };
  }
}

type SheetType = 'daily' | 'reminder' | 'help' | 'about' | 'theme' | 'backup' | null;

export default function ProfilePage() {
  const navigate = useNavigate();
  const { getTotalStats } = useWordStore();
  const { theme, setTheme } = useTheme();
  const stats = getTotalStats();

  const [sheet, setSheet] = useState<SheetType>(null);
  const [backupMode, setBackupMode] = useState<'export' | 'import'>('export');
  const [backupText, setBackupText] = useState('');
  const [backupCount, setBackupCount] = useState(0);
  const [importText, setImportText] = useState('');
  const [dailyGoal, setDailyGoal] = useState(getDailyGoal());
  const [dailyInput, setDailyInput] = useState(String(getDailyGoal()));
  const [reminder, setReminder] = useState(getReminder());

  const themeLabel = theme === 'light' ? '浅色模式' : theme === 'dark' ? '深色模式' : '跟随系统';

  const saveDailyGoal = () => {
    const n = parseInt(dailyInput, 10);
    if (isNaN(n) || n < 1 || n > 500) {
      toast.error('请输入1-500之间的数字');
      return;
    }
    try {
      localStorage.setItem(DAILY_KEY, String(n));
      setDailyGoal(n);
      toast.success(`每日学习目标已设为 ${n} 词`);
      setSheet(null);
    } catch {
      toast.error('保存失败');
    }
  };

  const saveReminder = async () => {
    try {
      localStorage.setItem(REMINDER_KEY, JSON.stringify(reminder));
      if (reminder.enabled) {
        if (!notificationsSupported()) {
          toast.error('当前浏览器不支持系统通知，提醒只能在 App 内显示');
        } else {
          const granted = await requestNotificationPermission();
          if (!granted) {
            toast.error('系统通知权限未授予，提醒可能不会弹出');
          } else {
            toast.success(`学习提醒已开启（${reminder.time}）`);
          }
        }
      } else {
        toast.success('学习提醒已关闭');
      }
      setSheet(null);
    } catch {
      toast.error('保存失败');
    }
  };

  const testNotification = async () => {
    const granted = await requestNotificationPermission();
    if (!granted) {
      toast.error('请先在系统/浏览器设置中允许通知');
      return;
    }
    const ok = await showNotification('单词速记 · 测试提醒', '如果你看到这条通知，说明提醒可以正常送达。');
    if (!ok) toast.error('通知发送失败，请检查系统通知权限');
  };

  const openExport = () => {
    const { text, count } = buildBackupText();
    setBackupMode('export');
    setBackupText(text);
    setBackupCount(count);
    setImportText('');
    setSheet('backup');
  };

  const openImport = () => {
    setBackupMode('import');
    setImportText('');
    setSheet('backup');
  };

  const doCopyBackup = async () => {
    try {
      await copyText(backupText);
      toast.success(`已复制 ${backupCount} 项数据，存到微信文件传输助手或备忘录即可`);
    } catch {
      toast.error('复制失败，可在文本框里长按全选手动复制');
    }
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await readClipboardText();
      if (!text.trim()) {
        toast.error('剪贴板是空的');
        return;
      }
      setImportText(text);
      toast.success('已从剪贴板读取备份内容');
    } catch {
      toast.error('读不到剪贴板，请在文本框里长按粘贴');
    }
  };

  const doRestore = async () => {
    if (!window.confirm('恢复会覆盖当前学习进度，确定继续吗？')) return;
    try {
      const count = await restoreBackupText(importText);
      toast.success(`已恢复 ${count} 项数据，正在刷新`);
      setTimeout(() => window.location.reload(), 700);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : '备份内容不可用');
    }
  };

  const clearData = () => {
    if (window.confirm('确定要清除所有学习进度吗？此操作不可恢复（每日目标、提醒、主题设置会保留）。')) {
      try {
        // 只清除当前账号的学习进度与每日记录，保留用户偏好设置
        const keys = dataKeys(getCurrentUser()?.id);
        [
          keys.progress, keys.daily, keys.progressBackup, keys.dailyBackup,
          keys.progressLastGood, keys.dailyLastGood,
          // 旧版无命名空间的键也要删；否则下次启动迁移逻辑会把它又并回来
          'vocabulary-app:progress', 'vocabulary-app:daily-records', 'vocabulary-app:stats',
        ].forEach((k) => localStorage.removeItem(k));
        toast.success('学习数据已清除');
        setTimeout(() => window.location.reload(), 600);
      } catch {
        toast.error('清除失败');
      }
    }
  };

  const menu = [
    { icon: BookOpen, label: '词书库', desc: '选择和管理学习词书', action: () => navigate('/books') },
    { icon: BarChart3, label: '学习统计', desc: '查看学习数据与趋势', action: () => navigate('/stats') },
    { icon: SpellCheck, label: '拼写测试', desc: '测试单词拼写记忆', action: () => navigate('/spelling') },
    { icon: Target, label: '每日学习量', desc: `当前目标：每天 ${dailyGoal} 词`, action: () => setSheet('daily') },
    { icon: Bell, label: '学习提醒', desc: reminder.enabled ? `已开启（${reminder.time}）` : '未开启', action: () => setSheet('reminder') },
    { icon: theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor, label: '主题模式', desc: themeLabel, action: () => setSheet('theme') },
    { icon: HelpCircle, label: '帮助与反馈', desc: '常见问题与使用帮助', action: () => setSheet('help') },
    { icon: Info, label: '关于单词速记', desc: '版本 1.24.44', action: () => setSheet('about') },
  ];

  return (
    <div className="min-h-screen">
      {/* 用户信息头部 */}
      <div className="bg-primary px-5 pt-12 pb-10 rounded-b-3xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white text-2xl font-bold">
            学
          </div>
          <div>
            <p className="text-white text-lg font-semibold">学习者</p>
            <p className="text-white/75 text-xs mt-1 flex items-center gap-1">
              <Flame className="w-3 h-3" />
              已坚持学习 {stats.daysLearned} 天
            </p>
          </div>
        </div>
      </div>

      {/* 学习数据 */}
      <div className="px-4 -mt-5">
        <div className="bg-card rounded-2xl border border-border p-4 grid grid-cols-3 shadow-sm">
          <DataItem value={stats.totalPassed} label="已掌握" />
          <DataItem value={stats.totalReviewing} label="复习中" divider />
          <DataItem value={stats.daysLearned} label="学习天数" />
        </div>
      </div>

      {/* 账号 */}
      <div className="px-4 mt-4">
        <button
          onClick={() => navigate('/account')}
          className="w-full bg-card rounded-2xl border border-border p-4 flex items-center gap-3 text-left hover-elevate active-elevate-2"
        >
          <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center text-base font-bold">
            账
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{getCurrentUser()?.name ?? '未登录（本机游客）'}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {getCurrentUser() ? '进度已绑定账号，点此管理' : '登录/注册后进度绑账号，游客数据自动并入'}
            </p>
          </div>
          <span className="text-muted-foreground text-lg">›</span>
        </button>
      </div>

      {/* 功能菜单 */}
      <div className="px-4 mt-5">
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          {menu.map((item, i) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className={`w-full flex items-center gap-3 px-4 py-3.5 hover-elevate active-elevate-2 ${
                  i < menu.length - 1 ? 'border-b border-border' : ''
                }`}
              >
                <Icon className="w-5 h-5 text-primary" />
                <div className="flex-1 text-left">
                  <p className="text-sm text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>

      {/* 数据备份 */}
      <div className="px-4 mt-5">
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-1">
            <Database className="w-4 h-4 text-primary" />
            <p className="text-sm font-medium text-foreground">数据备份</p>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            装新版本直接覆盖安装即可，进度、收藏、笔记、错词本都会保留，不需要备份。只有换手机或卸载重装才用得上这里。
          </p>
          <div className="flex gap-2">
            <button
              onClick={openExport}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              导出备份
            </button>
            <button
              onClick={openImport}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium"
            >
              <Upload className="w-4 h-4" />
              导入备份
            </button>
          </div>
          <p className="text-[10px] leading-relaxed text-muted-foreground/70 mt-2.5">
            点开弹层后复制里面那段文字，发到微信文件传输助手或存备忘录；换机装好后点“导入备份”把文字粘回去就行。
          </p>
        </div>
      </div>

      {/* 清除数据 */}
      <div className="px-4 mt-5">
        <button
          onClick={clearData}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-card border border-border text-destructive text-sm hover-elevate active-elevate-2"
        >
          <Trash2 className="w-4 h-4" />
          清除全部学习数据
        </button>
      </div>

      <p className="text-center text-xs text-muted-foreground/50 mt-8">
        单词速记 · 每天进步一点点
      </p>

      {/* 每日学习量设置 */}
      <Sheet open={sheet === 'daily'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">每日学习量</SheetTitle>
            <SheetDescription>设置每天计划背诵的单词数量</SheetDescription>
          </SheetHeader>
          <div className="mt-5">
            <label className="text-xs text-muted-foreground mb-2 block">每日目标（1-500词）</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="500"
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="输入每日学习量"
              />
              <Button onClick={saveDailyGoal}>保存</Button>
            </div>
            <div className="flex gap-2 mt-3">
              {[10, 20, 30, 50, 100].map((n) => (
                <button
                  key={n}
                  onClick={() => setDailyInput(String(n))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                    parseInt(dailyInput, 10) === n
                      ? 'bg-primary text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* 学习提醒设置 */}
      <Sheet open={sheet === 'reminder'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">学习提醒</SheetTitle>
            <SheetDescription>设置每日背单词提醒时间</SheetDescription>
          </SheetHeader>
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">开启提醒</span>
              <button
                onClick={() => setReminder((r) => ({ ...r, enabled: !r.enabled }))}
                className={`w-12 h-7 rounded-full transition-colors relative ${
                  reminder.enabled ? 'bg-primary' : 'bg-muted'
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all ${
                    reminder.enabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
            {reminder.enabled && (
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">提醒时间</label>
                <input
                  type="time"
                  value={reminder.time}
                  onChange={(e) => setReminder((r) => ({ ...r, time: e.target.value }))}
                  className="w-full px-4 py-3 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {notificationsSupported()
                ? '提醒依赖系统通知权限：首次开启请在弹窗中点击“允许”。添加到主屏幕后送达更稳定；App 被系统完全关闭时不保证送达。'
                : '当前浏览器不支持系统通知，提醒只能在 App 打开时显示。'}
            </p>
            {reminder.enabled && (
              <button
                onClick={testNotification}
                className="w-full py-2.5 rounded-xl border border-border text-xs text-foreground"
              >
                发送一条测试通知
              </button>
            )}
            <Button onClick={saveReminder}>保存</Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* 主题设置 */}
      <Sheet open={sheet === 'theme'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">主题模式</SheetTitle>
            <SheetDescription>选择应用的显示主题</SheetDescription>
          </SheetHeader>
          <div className="mt-5 space-y-2">
            {[
              { value: 'light' as const, label: '浅色模式', icon: Sun, desc: '明亮清爽的界面' },
              { value: 'dark' as const, label: '深色模式', icon: Moon, desc: '护眼省电的界面' },
              { value: 'system' as const, label: '跟随系统', icon: Monitor, desc: '自动跟随系统设置' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  onClick={() => {
                    setTheme(item.value);
                    toast.success(`已切换为${item.label}`);
                    setSheet(null);
                  }}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-colors ${
                    theme === item.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${theme === item.value ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                  </div>
                  {theme === item.value && <Check className="w-5 h-5 text-primary" />}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>

      {/* 帮助与反馈 */}
      <Sheet open={sheet === 'help'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 max-h-[80vh] overflow-y-auto">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">帮助与反馈</SheetTitle>
            <SheetDescription>常见问题与使用帮助</SheetDescription>
          </SheetHeader>
          <div className="mt-5 space-y-4">
            <FaqItem q="如何开始背单词？">
              在「学习」页面点击「开始今日学习」，进入学习卡片。先看单词回忆释义，点击卡片查看释义，认识了就点「过」。
            </FaqItem>
            <FaqItem q="什么是「过」？">
              「过」表示你已经学会了这个单词，标记后它将从学习队列中移除，不再出现。
            </FaqItem>
            <FaqItem q="如何设置复习次数？">
              在学习卡片或单词列表中长按单词，可选择1-5次快捷设置，或自定义输入任意次数。设置后单词会进入对应次数的分类。
            </FaqItem>
            <FaqItem q="次数分类在哪里看？">
              进入词书详情页，点击「次数列表」，可以看到所有已分类的次数模块，也可以搜索指定次数。
            </FaqItem>
            <FaqItem q="详情页底部的数字怎么用？">
              点击「自定义」进入轮盘：上下拖拽选择 -10 到 10 之间的数字，松手后数字会吸附到最近的刻度，点击「确定」才执行加减次数操作，并自动跳到下一个单词。设为 0 表示「过」。
            </FaqItem>
            <FaqItem q="单词怎么发音？">
              学习卡片、单词列表、详情页和拼写测试里的喇叭图标都可以朗读单词，使用手机或电脑自带的英文语音，不需要联网音频。若设备没有英文语音包，可在系统设置中安装。
            </FaqItem>
            <FaqItem q="数据会丢失吗？">
              所有学习数据保存在当前浏览器本地存储中。清除浏览器数据或卸载应用会导致数据丢失；「我的 → 数据备份」可导出 JSON 备份，换手机或重装后导入恢复。
            </FaqItem>
            <FaqItem q="如何安装到手机桌面？">
              iPhone：Safari打开 → 分享 → 添加到主屏幕。安卓：Chrome打开 → 菜单 → 添加到主屏幕。安装后可全屏运行，体验如原生APP。
            </FaqItem>
          </div>
        </SheetContent>
      </Sheet>

      {/* 关于 */}
      <Sheet open={sheet === 'about'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">关于单词速记</SheetTitle>
          </SheetHeader>
          <div className="mt-5 space-y-4">
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-primary mx-auto flex items-center justify-center text-white text-2xl font-bold mb-3">
                词
              </div>
              <p className="font-semibold text-foreground">单词速记</p>
              <p className="text-xs text-muted-foreground mt-1">版本 1.24.44</p>
            </div>
            <div className="space-y-2 text-sm text-foreground/80">
              <p>一款简洁高效的背单词应用，帮助你系统化管理词汇学习。</p>
              <p><strong>核心功能：</strong></p>
              <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1 ml-2">
                <li>四级、六级核心词库，真实词汇不重复</li>
                <li>「过」标记已学会单词</li>
                <li>长按设置自定义复习次数</li>
                <li>词书三级分类：全部/未学/次数列表</li>
                <li>详情页数字滚动选择器，一键加减次数</li>
                <li>单词列表排序：顺序/逆序/乱序</li>
                <li>全局单词搜索</li>
                <li>每日学习计划与提醒</li>
              </ul>
            </div>
            <p className="text-xs text-muted-foreground text-center pt-2">
              本应用无付费内容，所有功能免费使用
            </p>
          </div>
        </SheetContent>
      </Sheet>

      {/* 数据备份弹层 */}
      <Sheet open={sheet === 'backup'} onOpenChange={(o) => !o && setSheet(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 max-h-[88vh] overflow-y-auto">
          <SheetHeader className="text-left">
            <SheetTitle className="text-lg">{backupMode === 'export' ? '导出备份' : '导入备份'}</SheetTitle>
            <SheetDescription>
              {backupMode === 'export'
                ? `共 ${backupCount} 项数据。复制下面这段文字保存好，换机或重装后再粘回来。`
                : '把之前保存的备份文字粘到下面的框里，点“恢复数据”。'}
            </SheetDescription>
          </SheetHeader>

          {backupMode === 'export' ? (
            <>
              <textarea
                readOnly
                value={backupText}
                className="mt-4 w-full h-40 p-3 bg-muted rounded-xl text-[10px] leading-relaxed break-all outline-none resize-none"
              />
              <div className="mt-3 flex gap-2">
                <button
                  onClick={doCopyBackup}
                  className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-medium active-elevate-2"
                >
                  复制全部
                </button>
                <button
                  onClick={() => setSheet(null)}
                  className="flex-1 py-3 rounded-xl bg-muted text-foreground text-sm font-medium"
                >
                  关闭
                </button>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground/70 mt-2.5">
                一键复制失败时，长按上面框里的文字手动全选复制。
              </p>
            </>
          ) : (
            <>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="在这里长按粘贴备份文字…"
                className="mt-4 w-full h-40 p-3 bg-muted rounded-xl text-[10px] leading-relaxed break-all outline-none resize-none"
              />
              <div className="mt-3 flex gap-2">
                <button
                  onClick={pasteFromClipboard}
                  className="flex-1 py-3 rounded-xl bg-muted text-foreground text-sm font-medium"
                >
                  从剪贴板粘贴
                </button>
                <button
                  onClick={doRestore}
                  disabled={!importText.trim()}
                  className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-medium disabled:opacity-40"
                >
                  恢复数据
                </button>
              </div>
              <p className="text-[10px] leading-relaxed text-muted-foreground/70 mt-2.5">
                恢复前会再确认一次；恢复后应用自动刷新。
              </p>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function DataItem({ value, label, divider }: { value: number; label: string; divider?: boolean }) {
  return (
    <div className={`text-center ${divider ? 'border-x border-border' : ''}`}>
      <p className="text-xl font-bold text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function Button({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-medium hover-elevate active-elevate-2 flex items-center gap-1"
    >
      <Check className="w-4 h-4" />
      {children}
    </button>
  );
}

function FaqItem({ q, children }: { q: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border pb-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-left"
      >
        <span className="text-sm font-medium text-foreground">{q}</span>
        <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{children}</p>}
    </div>
  );
}














