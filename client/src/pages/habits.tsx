import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreHorizontal, Check, Minus, Pencil, Trash2 } from "lucide-react";
import { format, startOfDay, isSameDay, subDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { DynamicIcon } from "@/components/icon-picker";
import { ProgressRing } from "@/components/progress-ring";
import { StreakWidget } from "@/components/streak-widget";
import { HeatmapGrid } from "@/components/heatmap-grid";
import { HabitForm } from "@/components/habit-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Habit, HabitLog } from "@shared/schema";

function calculateStreak(logs: HabitLog[], targetValue: number): { current: number; longest: number; rate: number } {
  if (!logs || logs.length === 0) return { current: 0, longest: 0, rate: 0 };
  
  const today = startOfDay(new Date());
  const sortedLogs = [...logs].sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime());
  
  let currentStreak = 0;
  let checkDate = today;
  
  for (let i = 0; i < 365; i++) {
    const log = sortedLogs.find(l => isSameDay(new Date(l.logDate), checkDate));
    if (log && log.value >= targetValue) {
      currentStreak++;
      checkDate = subDays(checkDate, 1);
    } else if (isSameDay(checkDate, today)) {
      checkDate = subDays(checkDate, 1);
    } else {
      break;
    }
  }

  let longestStreak = 0;
  let tempStreak = 0;
  for (const log of sortedLogs) {
    if (log.value >= targetValue) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  const completedDays = logs.filter(l => l.value >= targetValue).length;
  const rate = logs.length > 0 ? Math.round((completedDays / logs.length) * 100) : 0;

  return { current: currentStreak, longest: longestStreak, rate };
}

export default function HabitsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [logInputs, setLogInputs] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const { data: habits, isLoading } = useQuery<Habit[]>({
    queryKey: ["/api/habits"],
  });

  const { data: habitLogs } = useQuery<HabitLog[]>({
    queryKey: ["/api/habit-logs"],
  });

  const logMutation = useMutation({
    mutationFn: async ({ habitId, value }: { habitId: string; value: number }) => {
      const today = format(new Date(), "yyyy-MM-dd");
      const existingLog = habitLogs?.find(
        l => l.habitId === habitId && l.logDate === today
      );
      if (existingLog) {
        await apiRequest("PATCH", `/api/habit-logs/${existingLog.id}`, { value });
      } else {
        await apiRequest("POST", "/api/habit-logs", { habitId, logDate: today, value });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habit-logs"] });
      toast({ title: "Progress logged!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/habits/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({ title: "Habit deleted" });
    },
  });

  const getLogsForHabit = (habitId: string) => {
    return habitLogs?.filter(l => l.habitId === habitId) || [];
  };

  const getTodayLog = (habitId: string) => {
    const today = format(new Date(), "yyyy-MM-dd");
    return habitLogs?.find(l => l.habitId === habitId && l.logDate === today);
  };

  const handleBinaryToggle = (habit: Habit) => {
    const todayLog = getTodayLog(habit.id);
    const newValue = todayLog?.value === habit.targetValue ? 0 : habit.targetValue;
    logMutation.mutate({ habitId: habit.id, value: newValue });
  };

  const handleQuantitativeLog = (habit: Habit) => {
    const inputValue = parseInt(logInputs[habit.id] || "0");
    if (inputValue >= 0) {
      logMutation.mutate({ habitId: habit.id, value: inputValue });
      setLogInputs(prev => ({ ...prev, [habit.id]: "" }));
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="text-3xl font-bold">Habits</h1>
          <p className="text-muted-foreground">Build consistent habits to reach your goals</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-habit">
              <Plus className="w-4 h-4 mr-2" />
              New Habit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Habit</DialogTitle>
            </DialogHeader>
            <HabitForm onSuccess={() => setCreateDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {habits && habits.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No habits yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">
              Start building habits that support your goals. Track them daily to build consistency.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Habit
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {habits?.map((habit) => {
            const logs = getLogsForHabit(habit.id);
            const todayLog = getTodayLog(habit.id);
            const todayValue = todayLog?.value || 0;
            const todayProgress = Math.min((todayValue / habit.targetValue) * 100, 100);
            const streakData = calculateStreak(logs, habit.targetValue);
            const isBinary = habit.habitType === "binary";

            return (
              <Card key={habit.id} className="relative" data-testid={`habit-card-${habit.id}`}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${habit.colorHex}20` }}
                    >
                      <DynamicIcon 
                        name={habit.iconKey} 
                        className="w-6 h-6"
                        style={{ color: habit.colorHex }}
                      />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{habit.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {isBinary ? "Daily check-in" : `${habit.targetValue} ${habit.unitLabel || "units"} / day`}
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingHabit(habit)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => deleteMutation.mutate(habit.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    {isBinary ? (
                      <Button
                        variant={todayValue >= habit.targetValue ? "default" : "outline"}
                        className="gap-2"
                        onClick={() => handleBinaryToggle(habit)}
                        style={todayValue >= habit.targetValue ? { backgroundColor: habit.colorHex } : {}}
                        data-testid={`button-toggle-habit-${habit.id}`}
                      >
                        {todayValue >= habit.targetValue ? (
                          <>
                            <Check className="w-4 h-4" />
                            Done Today
                          </>
                        ) : (
                          <>
                            <Minus className="w-4 h-4" />
                            Mark Complete
                          </>
                        )}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          placeholder="0"
                          className="w-20"
                          value={logInputs[habit.id] || ""}
                          onChange={(e) => setLogInputs(prev => ({ ...prev, [habit.id]: e.target.value }))}
                          data-testid={`input-habit-value-${habit.id}`}
                        />
                        <span className="text-sm text-muted-foreground">
                          {habit.unitLabel || "units"}
                        </span>
                        <Button 
                          size="sm"
                          onClick={() => handleQuantitativeLog(habit)}
                          data-testid={`button-log-habit-${habit.id}`}
                        >
                          Log
                        </Button>
                      </div>
                    )}
                    <ProgressRing 
                      progress={todayProgress} 
                      size={56} 
                      strokeWidth={5}
                      color={habit.colorHex}
                    />
                  </div>

                  <StreakWidget 
                    currentStreak={streakData.current}
                    longestStreak={streakData.longest}
                    color={habit.colorHex}
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last 30 days</span>
                      <Badge variant="secondary" className="text-xs">
                        {streakData.rate}% success
                      </Badge>
                    </div>
                    <HeatmapGrid 
                      logs={logs}
                      targetValue={habit.targetValue}
                      color={habit.colorHex}
                      days={30}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!editingHabit} onOpenChange={(open) => !open && setEditingHabit(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Habit</DialogTitle>
          </DialogHeader>
          {editingHabit && (
            <HabitForm habit={editingHabit} onSuccess={() => setEditingHabit(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
