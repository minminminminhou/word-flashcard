import { useSyncExternalStore } from 'react';
import { JP_LEVELS, getJPLevel } from '@/data/japanese';
import { getJapaneseLevel, setJapaneseLevel, subscribeJapaneseLevel } from '@/data/japaneseLevel';
import { cn } from '@/lib/utils';

interface JapaneseLevelBarProps {
  className?: string;
  showDescription?: boolean;
}

/** 日语词书内的级别选择条：入门 / N5 / N4 / N3 / N2 / N1 */
export default function JapaneseLevelBar({ className, showDescription = false }: JapaneseLevelBarProps) {
  const current = useSyncExternalStore(subscribeJapaneseLevel, getJapaneseLevel, getJapaneseLevel);
  const currentLevel = getJPLevel(current);

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {JP_LEVELS.map((level) => {
          const active = level.id === current;
          return (
            <button
              key={level.id}
              type="button"
              aria-pressed={active}
              onClick={() => setJapaneseLevel(level.id)}
              className={cn(
                'shrink-0 h-8 px-3 rounded-full text-xs font-medium border transition-colors',
                active
                  ? 'text-white border-transparent shadow-sm'
                  : 'bg-muted text-muted-foreground border-transparent active-elevate-2',
              )}
              style={active ? { backgroundColor: level.color } : undefined}
            >
              {level.short}
              <span className={cn('ml-1 tabular-nums', active ? 'text-white/70' : 'text-muted-foreground/60')}>
                {level.wordCount}
              </span>
            </button>
          );
        })}
      </div>
      {showDescription && (
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {currentLevel.description}
          {currentLevel.exam ? ' · 当前只显示这一级词汇' : ''}
        </p>
      )}
    </div>
  );
}
