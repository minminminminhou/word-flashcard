import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

interface ReviewCountSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  word: string;
  currentCount: number | null;
  onConfirm: (count: number) => void;
}

const QUICK = [1, 2, 3, 4, 5];

export default function ReviewCountSheet({
  open,
  onOpenChange,
  word,
  currentCount,
  onConfirm,
}: ReviewCountSheetProps) {
  const [customValue, setCustomValue] = useState<string>('');

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setCustomValue('');
    }
    onOpenChange(next);
  };

  const handleQuick = (n: number) => {
    onConfirm(n);
    onOpenChange(false);
  };

  const handleCustomConfirm = () => {
    const n = parseInt(customValue, 10);
    if (!isNaN(n) && n > 0) {
      onConfirm(n);
      onOpenChange(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
        <SheetHeader className="text-left">
          <SheetTitle className="text-lg">设置复习次数</SheetTitle>
          <SheetDescription>
            「{word}」还需要背几次？
          </SheetDescription>
        </SheetHeader>

        {/* 第一行：1-5快捷选择 */}
        <div className="grid grid-cols-5 gap-2 mt-5">
          {QUICK.map((n) => (
            <button
              key={n}
              onClick={() => handleQuick(n)}
              className={`h-12 rounded-xl text-base font-medium transition-colors ${
                currentCount === n
                  ? 'bg-primary text-white'
                  : 'bg-muted text-foreground hover:bg-muted/70'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        {/* 第二行：自定义输入 */}
        <div className="mt-4">
          <p className="text-xs text-muted-foreground mb-2">自定义次数（可输入任意正整数）</p>
          <div className="flex gap-2">
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomConfirm()}
              placeholder="输入还需背诵的次数"
              className="flex-1 px-4 py-3 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30"
            />
            <Button
              onClick={handleCustomConfirm}
              className="bg-primary px-5"
              disabled={!customValue || parseInt(customValue, 10) <= 0}
            >
              确认
            </Button>
          </div>
        </div>

        <button
          onClick={() => onOpenChange(false)}
          className="w-full mt-5 py-2.5 text-sm text-muted-foreground"
        >
          取消
        </button>
      </SheetContent>
    </Sheet>
  );
}
