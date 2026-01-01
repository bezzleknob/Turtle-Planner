import { Flame } from "lucide-react";

interface StreakWidgetProps {
  currentStreak: number;
  longestStreak: number;
  color?: string;
}

export function StreakWidget({ currentStreak, longestStreak, color = "#F97316" }: StreakWidgetProps) {
  return (
    <div className="flex items-center gap-3">
      <div 
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
        style={{ backgroundColor: `${color}20` }}
      >
        <Flame className="w-5 h-5" style={{ color }} />
        <span className="text-lg font-bold" style={{ color }}>
          {currentStreak}
        </span>
        <span className="text-sm text-muted-foreground">day streak</span>
      </div>
      <div className="text-sm text-muted-foreground">
        Best: <span className="font-medium">{longestStreak}</span>
      </div>
    </div>
  );
}
