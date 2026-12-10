import { Trophy, Users, Flame, UserPlus, TrendingUp, Calendar } from 'lucide-react';
import { useWordStore } from '@/hooks/useWordStore';
import { toast } from 'sonner';

function getStreak(records: { date: string; learned: number; passed: number; reviewed: number }[]) {
  const map = new Map(records.map((r) => [r.date, r]));
  let count = 0;
  const today = new Date();
  for (let i = 0; i < 3650; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const r = map.get(`${y}-${m}-${day}`);
    if (r && r.learned + r.passed + r.reviewed > 0) {
      count++;
    } else if (i > 0) {
      break;
    }
  }
  return count;
}

export default function TogetherPage() {
  const { getTotalStats, getWordsByBook, getDailyRecords } = useWordStore();
  const totalStats = getTotalStats();
  const streak = getStreak(getDailyRecords());
  const cet4Words = getWordsByBook('cet4');
  const cet6Words = getWordsByBook('cet6');

  const cet4Passed = cet4Words.filter((w) => w.status === 'passed').length;
  const cet6Passed = cet6Words.filter((w) => w.status === 'passed').length;
  const totalWords = cet4Words.length + cet6Words.length;
  const totalPassed = cet4Passed + cet6Passed;

  const invite = async () => {
    const text = `我在用「单词速记」背四六级核心词，已掌握 ${totalPassed} 个单词。一起背：${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: '单词速记', text, url: window.location.href });
        return;
      }
    } catch {
      // 用户取消分享则退回复制
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success('邀请文案已复制，粘贴发给好友即可');
    } catch {
      toast.info(`复制失败，可手动复制：${text}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* 顶部 */}
      <div className="bg-primary px-5 pt-12 pb-6 rounded-b-3xl">
        <h1 className="text-xl font-bold text-white">一起背</h1>
        <p className="text-white/80 text-xs mt-1">记录你的学习足迹，坚持就是胜利</p>

        {/* 我的数据 */}
        <div className="flex gap-6 mt-5">
          <div>
            <p className="text-white text-2xl font-bold">{totalPassed}</p>
            <p className="text-white/70 text-xs">已掌握单词</p>
          </div>
          <div>
            <p className="text-white text-2xl font-bold">{totalStats.daysLearned}</p>
            <p className="text-white/70 text-xs">学习天数</p>
          </div>
          <div>
            <p className="text-white text-2xl font-bold">{totalWords}</p>
            <p className="text-white/70 text-xs">词库总量</p>
          </div>
        </div>
      </div>

      {/* 学习进度 */}
      <div className="px-4 -mt-3">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-sm text-foreground">我的学习进度</h2>
          </div>
          <div className="space-y-3">
            <ProgressRow label="四级词汇" passed={cet4Passed} total={cet4Words.length} color="#1FA971" />
            <ProgressRow label="六级词汇" passed={cet6Passed} total={cet6Words.length} color="#4F7CDF" />
          </div>
        </div>
      </div>

      {/* 学习日历 */}
      <div className="px-4 mt-4">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-accent" />
            <h2 className="font-semibold text-sm text-foreground">连续打卡</h2>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-8 h-8 text-orange-500" />
            <div>
              <p className="text-2xl font-bold text-foreground">{streak} 天</p>
              <p className="text-xs text-muted-foreground">当前连续学习天数</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            当天完成至少一个单词操作（过 / 加减复习次数）即自动打卡，累计学习 {totalStats.daysLearned} 天。
          </p>
        </div>
      </div>

      {/* 邀请好友 */}
      <div className="px-4 mt-4">
        <div className="bg-card rounded-2xl border border-border p-4 flex items-center gap-3 shadow-sm">
          <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center">
            <Users className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">邀请好友一起背</p>
            <p className="text-xs text-muted-foreground">和朋友互相监督，共同进步</p>
          </div>
          <button
            onClick={invite}
            className="flex items-center gap-1 text-xs bg-primary text-white px-3 py-1.5 rounded-lg hover-elevate active-elevate-2"
          >
            <UserPlus className="w-3 h-3" />
            邀请
          </button>
        </div>
      </div>

      {/* 排行榜说明 */}
      <div className="px-4 mt-4 mb-8">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="w-4 h-4 text-accent" />
            <h2 className="font-semibold text-sm text-foreground">排行榜</h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            排行榜功能需要好友加入后才能显示排名。目前仅展示你自己的真实学习数据，
            不会使用虚假用户数据。邀请好友加入后，你们的学习进度将在这里同屏比拼。
          </p>
          <div className="mt-3 p-3 bg-muted rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">我</span>
              <span className="text-sm font-semibold text-primary">{totalPassed} 词</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressRow({ label, passed, total, color }: { label: string; passed: number; total: number; color: string }) {
  const percent = total > 0 ? Math.round((passed / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-foreground">{label}</span>
        <span className="text-muted-foreground">{passed} / {total} ({percent}%)</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
