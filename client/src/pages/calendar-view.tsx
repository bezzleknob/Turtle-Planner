import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Target, CheckSquare, Repeat } from "lucide-react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isWithinInterval,
  parseISO,
  startOfDay 
} from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Goal, Task, Habit, HabitLog, LifeVision } from "@shared/schema";

interface CalendarEvent {
  id: string;
  title: string;
  type: "goal" | "task" | "habit";
  colorHex: string;
  startDate: string;
  endDate?: string;
  status?: string;
}

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: visions } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const { data: goals, isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: habits } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: habitLogs } = useQuery<HabitLog[]>({
    queryKey: ["/api/habit-logs"],
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getVisionColor = (visionId: string) => {
    return visions?.find(v => v.id === visionId)?.colorHex || "#8B5CF6";
  };

  const getEventsForDay = (day: Date): CalendarEvent[] => {
    const events: CalendarEvent[] = [];
    const dayStr = format(day, "yyyy-MM-dd");

    goals?.forEach(goal => {
      const goalStart = parseISO(goal.startDate);
      const goalEnd = parseISO(goal.endDate);
      if (isWithinInterval(startOfDay(day), { start: goalStart, end: goalEnd })) {
        events.push({
          id: goal.id,
          title: goal.title,
          type: "goal",
          colorHex: goal.colorHex || getVisionColor(goal.visionId),
          startDate: goal.startDate,
          endDate: goal.endDate,
          status: goal.status,
        });
      }
    });

    tasks?.forEach(task => {
      if (task.dueDate === dayStr || task.startDate === dayStr) {
        const goal = goals?.find(g => g.id === task.goalId);
        events.push({
          id: task.id,
          title: task.title,
          type: "task",
          colorHex: goal?.colorHex || getVisionColor(goal?.visionId || ""),
          startDate: task.startDate || task.dueDate || "",
          endDate: task.dueDate || undefined,
          status: task.status,
        });
      }
    });

    habits?.forEach(habit => {
      const log = habitLogs?.find(l => l.habitId === habit.id && l.logDate === dayStr);
      if (log && log.value > 0) {
        events.push({
          id: `${habit.id}-${dayStr}`,
          title: habit.name,
          type: "habit",
          colorHex: habit.colorHex,
          startDate: dayStr,
          status: log.value >= habit.targetValue ? "completed" : "partial",
        });
      }
    });

    return events;
  };

  const goToPreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  const isLoading = goalsLoading || tasksLoading;

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const firstDayOfMonth = monthStart.getDay();
  const totalCells = Math.ceil((days.length + firstDayOfMonth) / 7) * 7;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold">Calendar</h1>
          <p className="text-muted-foreground">View your goals, tasks, and habits</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={goToToday} data-testid="button-calendar-today">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={goToPreviousMonth} data-testid="button-calendar-prev">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-lg font-semibold min-w-[160px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </span>
          <Button variant="ghost" size="icon" onClick={goToNextMonth} data-testid="button-calendar-next">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b">
            {weekDays.map((day) => (
              <div 
                key={day} 
                className="p-3 text-center text-sm font-medium text-muted-foreground border-r last:border-r-0"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {Array.from({ length: totalCells }).map((_, index) => {
              const dayIndex = index - firstDayOfMonth;
              const day = dayIndex >= 0 && dayIndex < days.length ? days[dayIndex] : null;
              const isToday = day && isSameDay(day, new Date());
              const isCurrentMonth = day && isSameMonth(day, currentDate);
              const events = day ? getEventsForDay(day) : [];

              return (
                <div
                  key={index}
                  className={`min-h-28 p-2 border-r border-b last:border-r-0 ${
                    !isCurrentMonth ? "bg-muted/30" : ""
                  }`}
                  data-testid={day ? `calendar-day-${format(day, "yyyy-MM-dd")}` : undefined}
                >
                  {day && (
                    <>
                      <div 
                        className={`text-sm font-medium mb-1 w-7 h-7 flex items-center justify-center rounded-full ${
                          isToday ? "bg-primary text-primary-foreground" : ""
                        } ${!isCurrentMonth ? "text-muted-foreground" : ""}`}
                      >
                        {format(day, "d")}
                      </div>
                      <ScrollArea className="h-20">
                        <div className="space-y-1">
                          {events.slice(0, 3).map((event) => (
                            <Tooltip key={event.id}>
                              <TooltipTrigger asChild>
                                <div
                                  className="text-xs px-1.5 py-0.5 rounded truncate cursor-pointer"
                                  style={{
                                    backgroundColor: `${event.colorHex}20`,
                                    color: event.colorHex,
                                    borderLeft: `2px solid ${event.colorHex}`,
                                  }}
                                >
                                  {event.type === "goal" && <Target className="w-3 h-3 inline mr-1" />}
                                  {event.type === "task" && <CheckSquare className="w-3 h-3 inline mr-1" />}
                                  {event.type === "habit" && <Repeat className="w-3 h-3 inline mr-1" />}
                                  {event.title}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-xs">
                                  <div className="font-medium">{event.title}</div>
                                  <div className="capitalize">{event.type}</div>
                                  {event.status && <div className="capitalize">{event.status.replace("_", " ")}</div>}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                          {events.length > 3 && (
                            <div className="text-xs text-muted-foreground px-1.5">
                              +{events.length - 3} more
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-6 mt-4 justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Target className="w-4 h-4" />
          Goals
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CheckSquare className="w-4 h-4" />
          Tasks
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Repeat className="w-4 h-4" />
          Habits
        </div>
      </div>
    </div>
  );
}
