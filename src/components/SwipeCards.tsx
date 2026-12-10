import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface SwipeCardsProps {
  index: number;
  count: number;
  onIndexChange: (index: number) => void;
  children: React.ReactNode;
  className?: string;
  hint?: (index: number, count: number) => string;
  /** 静止时是否露出下一张卡的半透明预览；false 时只有拖动过程中才浮现 */
  previewBehind?: boolean;
}

const FLY_MS = 220;

/**
 * 卡片叠放式滑动（不是横向滚动条）：
 * 当前卡在最上层，下一张在背后微微露出；手指拖动时卡片跟手平移并轻微倾斜，
 * 松手超过阈值就整张滑出、下一张顶上来，回弹则归位。全程不出现滚动条与左右箭头。
 */
export default function SwipeCards({
  index,
  count,
  onIndexChange,
  children,
  className,
  hint,
  previewBehind = true,
}: SwipeCardsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState(0);
  const dragRef = useRef(0);
  const [flying, setFlying] = useState<-1 | 0 | 1>(0);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef({ startX: 0, startY: 0, active: false, locked: false });

  const setDragValue = (v: number) => {
    dragRef.current = v;
    setDrag(v);
  };

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (index > count - 1) onIndexChange(Math.max(0, count - 1));
  }, [count, index, onIndexChange]);

  const clamp = useCallback((i: number) => Math.max(0, Math.min(count - 1, i)), [count]);

  const go = useCallback(
    (dir: -1 | 1) => {
      const target = clamp(index + dir);
      if (target === index) {
        setDragValue(0);
        return;
      }
      setFlying(dir);
      window.setTimeout(() => {
        onIndexChange(target);
        setDragValue(0);
        setFlying(0);
      }, FLY_MS);
    },
    [clamp, index, onIndexChange],
  );

  const finish = useCallback(() => {
    const dx = dragRef.current;
    const threshold = Math.min(78, Math.max(40, width * 0.2));
    if (dx <= -threshold && index < count - 1) go(1);
    else if (dx >= threshold && index > 0) go(-1);
    else setDragValue(0);
  }, [count, go, index, width]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (count <= 1 || flying) return;
    e.stopPropagation();
    gesture.current = { startX: e.clientX, startY: e.clientY, active: true, locked: false };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g.active || count <= 1 || flying) return;
    e.stopPropagation();
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        g.active = false; // 交给页面纵向滚动
        return;
      }
      g.locked = true;
      setDragging(true);
    }
    let next = dx;
    if ((index === 0 && dx > 0) || (index === count - 1 && dx < 0)) next = dx * 0.3;
    setDragValue(next);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g.active) return;
    e.stopPropagation();
    g.active = false;
    if (!g.locked) return;
    setDragging(false);
    finish();
  };

  const list = Array.isArray(children) ? children : [children];
  const ratio = width > 0 ? drag / width : 0;

  return (
    <div className={cn('select-none', className)}>
      <div
        ref={viewportRef}
        className="relative overflow-hidden"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseMove={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
      >
        {/* 背后那张：只有下一张，略微上移缩小，拖动时顶上来 */}
        {index < count - 1 && (
          <div
            className="absolute inset-x-0 top-0 pointer-events-none"
            style={{
              zIndex: 0,
              transform: `translateY(${6 - Math.min(6, Math.abs(ratio) * 8)}px) scale(${0.94 + Math.min(0.06, Math.abs(ratio) * 0.06)})`,
              opacity: previewBehind
                ? 0.55 + Math.min(0.35, Math.abs(ratio) * 0.5)
                : Math.min(1, Math.abs(ratio) * 1.6),
              transition: dragging ? 'none' : 'transform 280ms cubic-bezier(0.22,0.61,0.36,1), opacity 280ms ease',
            }}
          >
            {list[index + 1]}
          </div>
        )}

        {/* 当前卡：跟手平移 + 轻微倾斜，越过阈值整张飞出 */}
        <div
          className="relative"
          style={{
            zIndex: 1,
            transform: `translateX(${drag + (flying !== 0 ? flying * (width || 1) * 0.9 : 0)}px) rotate(${ratio * 4.5}deg)`,
            opacity: flying !== 0 ? 0 : 1 - Math.min(0.35, Math.abs(ratio) * 0.45),
            transition: dragging
              ? 'none'
              : flying !== 0
                ? `transform ${FLY_MS}ms ease-out, opacity ${FLY_MS}ms ease-out`
                : 'transform 260ms cubic-bezier(0.22,0.61,0.36,1), opacity 260ms ease',
            willChange: 'transform, opacity',
          }}
        >
          {list[index]}
        </div>
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 张`}
              onClick={() => onIndexChange(i)}
              onMouseDown={(e) => e.stopPropagation()}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-4 bg-primary' : 'w-1.5 bg-muted-foreground/30',
              )}
            />
          ))}
        </div>
      )}
      {count > 1 && hint && (
        <p className="text-center text-[10px] text-muted-foreground/60 mt-1">{hint(index, count)}</p>
      )}
    </div>
  );
}
