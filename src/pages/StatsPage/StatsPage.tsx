import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, Target, Flame, BookOpen, CheckCircle, RefreshCw } from 'lucide-react';
import { useWordStore } from '@/hooks/useWordStore';
import { BOOKS } from '@/data/books';
import { getCurrentBookId } from '@/data/currentBook';

export default function StatsPage() {
  const navigate = useNavigate();
  const { getBookStats, getDailyRecords, getTodayStats } = useWordStore();

  const bookId = getCurrentBookId();
  const book = BOOKS.find((b) => b.id === bookId);
  const bookStats = getBookStats(bookId);
  const dailyRecords = getDailyRecords();
  const todayStats = getTodayStats();
  const daysLearned = useMemo(
    () => dailyRecords.filter((r) => r.learned + r.passed + r.reviewed > 0).length,
    [dailyRecords],
  );

  // 最近7天数据
  const last7Days = useMemo(() => {
    const days: { date: string; label: string; learned: number; passed: number; reviewed: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${day}`;
      const record = dailyRecords.find((r) => r.date === dateStr);
      days.push({
        date: dateStr,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        learned: record?.learned ?? 0,
        passed: record?.passed ?? 0,
        reviewed: record?.reviewed ?? 0,
      });
    }
    return days;
  }, [dailyRecords]);

  const maxCount = Math.max(...last7Days.map((d) => d.learned + d.passed + d.reviewed), 1);

  // 计算连续学习天数
  const streak = useMemo(() => {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${day}`;
      const record = dailyRecords.find((r) => r.date === dateStr);
      if (record && (record.learned > 0 || record.passed > 0 || record.reviewed > 0)) {
        count++;
      } else if (i > 0) {
        break;
      }
    }
    return count;
  }, [dailyRecords]);

  // 总学习量
  const totalLearned = dailyRecords.reduce((sum, r) => sum + r.learned + r.passed + r.reviewed, 0);

  // 近 12 周热力图
  const heatmap = useMemo(() => {
    const dayMs = 24 * 60 * 60 * 1000;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const mondayOffset = (today.getDay() + 6) % 7;
    const start = new Date(today.getTime() - (mondayOffset + 11 * 7) * dayMs);
    const map = new Map(dailyRecords.map((r) => [r.date, r.learned + r.passed + r.reviewed]));
    const cells: { date: string; count: number; level: number }[] = [];
    for (let i = 0; i < 84; i++) {
      const d = new Date(start.getTime() + i * dayMs);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const date = `${y}-${m}-${day}`;
      const count = map.get(date) ?? 0;
      const level = count === 0 ? 0 : count < 5 ? 1 : count < 10 ? 2 : count < 20 ? 3 : 4;
      cells.push({ date, count, level });
    }
    return cells;
  }, [dailyRecords]);

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部栏 */}
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <button
          onClick={() => navigate('/', { replace: true })}
          className="p-2 -ml-2 hover-elevate rounded-lg"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-base font-semibold text-foreground">学习统计</span>
        <div className="w-9" />
      </div>

      <div className="px-4 pb-8 space-y-4">
        {/* 今日数据卡片 */}
        <div className="bg-primary rounded-2xl p-5 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5" />
            <span className="font-medium">今日学习</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold">{todayStats.learned + todayStats.passed + todayStats.reviewed}</p>
              <p className="text-xs text-white/70 mt-1">学习词次</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{todayStats.learned}</p>
              <p className="text-xs text-white/70 mt-1">新学</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{todayStats.reviewed}</p>
              <p className="text-xs text-white/70 mt-1">复习</p>
            </div>
          </div>
        </div>

        {/* 总览数据 */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<BookOpen className="w-5 h-5 text-primary" />}
            label="累计学习"
            value={totalLearned}
            unit="次"
          />
          <StatCard
            icon={<Flame className="w-5 h-5 text-accent" />}
            label="连续学习"
            value={streak}
            unit="天"
          />
          <StatCard
            icon={<CheckCircle className="w-5 h-5 text-success" />}
            label="已掌握"
            value={bookStats.passed}
            unit="词"
          />
          <StatCard
            icon={<RefreshCw className="w-5 h-5 text-info" />}
            label="待复习"
            value={bookStats.due}
            unit="词"
          />
        </div>

        {/* 热力图 */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground text-sm">学习日历（近 12 周）</span>
          </div>
          <div className="flex gap-1.5">
            <div className="flex flex-col gap-1 pt-0.5">
              {['一', '二', '三', '四', '五', '六', '日'].map((w) => (
                <span key={w} className="text-[9px] text-muted-foreground h-3 leading-3">{w}</span>
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-1 flex-1">
              {heatmap.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}：${cell.count} 次`}
                  className={`h-3 rounded-[3px] ${
                    cell.level === 0 ? 'bg-muted' :
                    cell.level === 1 ? 'bg-primary/20' :
                    cell.level === 2 ? 'bg-primary/40' :
                    cell.level === 3 ? 'bg-primary/65' : 'bg-primary'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-end gap-1.5 mt-2">
            <span className="text-[10px] text-muted-foreground">少</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <div
                key={l}
                className={`w-2.5 h-2.5 rounded-[2px] ${
                  l === 0 ? 'bg-muted' : l === 1 ? 'bg-primary/20' : l === 2 ? 'bg-primary/40' : l === 3 ? 'bg-primary/65' : 'bg-primary'
                }`}
              />
            ))}
            <span className="text-[10px] text-muted-foreground">多</span>
          </div>
        </div>

        {/* 近7天学习趋势 */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground text-sm">近7天学习趋势</span>
          </div>
          <div className="flex items-end justify-between gap-2 h-32">
            {last7Days.map((day) => {
              const total = day.learned + day.passed + day.reviewed;
              const height = (total / maxCount) * 100;
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col items-center justify-end h-24">
                    <div
                      className="w-full max-w-[24px] bg-primary/80 rounded-t-md transition-all"
                      style={{ height: `${Math.max(height, 2)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{day.label}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-primary/80" />
              <span className="text-[10px] text-muted-foreground">学习次数</span>
            </div>
          </div>
        </div>

        {/* 近7天明细 */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground text-sm">近7天明细</span>
          </div>
          <div className="space-y-2">
            {last7Days.slice().reverse().map((day) => {
              const total = day.learned + day.passed + day.reviewed;
              return (
                <div key={day.date} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <span className="text-sm text-foreground">{day.label}</span>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-muted-foreground">学会 {day.passed}</span>
                    <span className="text-muted-foreground">复习 {day.reviewed}</span>
                    <span className="text-primary font-medium">共 {total}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 学习进度 */}
        <div className="bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-primary" />
            <span className="font-medium text-foreground text-sm">当前词书进度</span>
            {book && (
              <span className="ml-auto text-[11px] text-muted-foreground">{book.name}</span>
            )}
          </div>
          <div className="space-y-3">
            <ProgressBar
              label="已掌握"
              value={bookStats.passed}
              max={bookStats.total}
              color="bg-success"
            />
            <ProgressBar
              label="复习中"
              value={bookStats.reviewing}
              max={bookStats.total}
              color="bg-accent"
            />
            <ProgressBar
              label="未学习"
              value={bookStats.unlearned}
              max={bookStats.total}
              color="bg-muted-foreground/40"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">
            {book ? `《${book.name}》` : ''}共 {bookStats.total} 词，已坚持 {daysLearned} 天
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit }: { icon: React.ReactNode; label: string; value: number; unit: string }) {
  return (
    <div className="bg-card rounded-2xl border border-border p-4">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        <span className="text-xs text-muted-foreground">{unit}</span>
      </div>
    </div>
  );
}

function ProgressBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const percent = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-foreground">{label}</span>
        <span className="text-xs text-muted-foreground">{value} 词 ({percent.toFixed(1)}%)</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
