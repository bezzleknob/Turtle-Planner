import { format, subDays, startOfDay, isSameDay } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { HabitLog } from "@shared/schema";

interface HeatmapGridProps {
  logs: HabitLog[];
  targetValue: number;
  color: string;
  days?: number;
}

export function HeatmapGrid({ logs, targetValue, color, days = 30 }: HeatmapGridProps) {
  const today = startOfDay(new Date());
  const cells = Array.from({ length: days }, (_, i) => {
    const date = subDays(today, days - 1 - i);
    const log = logs.find(l => isSameDay(new Date(l.logDate), date));
    const value = log?.value || 0;
    const percentage = Math.min((value / targetValue) * 100, 100);
    
    return {
      date,
      value,
      percentage,
      log,
    };
  });

  const getOpacity = (percentage: number) => {
    if (percentage === 0) return 0.1;
    if (percentage < 25) return 0.25;
    if (percentage < 50) return 0.4;
    if (percentage < 75) return 0.6;
    if (percentage < 100) return 0.8;
    return 1;
  };

  return (
    <div className="flex flex-wrap gap-1">
      {cells.map((cell, i) => (
        <Tooltip key={i}>
          <TooltipTrigger asChild>
            <div
              className="w-4 h-4 rounded-sm cursor-pointer transition-transform hover:scale-125"
              style={{
                backgroundColor: color,
                opacity: getOpacity(cell.percentage),
              }}
              data-testid={`heatmap-cell-${format(cell.date, "yyyy-MM-dd")}`}
            />
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-xs">
              <div className="font-medium">{format(cell.date, "MMM d, yyyy")}</div>
              <div>{cell.value} / {targetValue} ({Math.round(cell.percentage)}%)</div>
            </div>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
