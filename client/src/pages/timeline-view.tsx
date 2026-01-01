import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  differenceInDays,
  addMonths,
  subMonths,
  parseISO,
  isWithinInterval,
  startOfDay,
  max,
  min
} from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DynamicIcon } from "@/components/icon-picker";
import type { Goal, Task, LifeVision } from "@shared/schema";

type ZoomLevel = "week" | "month" | "quarter";

export default function TimelineView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>("month");

  const { data: visions, isLoading: visionsLoading } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const { data: goals, isLoading: goalsLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const getMonthsToShow = () => {
    switch (zoomLevel) {
      case "week": return 1;
      case "month": return 3;
      case "quarter": return 6;
    }
  };

  const monthsToShow = getMonthsToShow();
  const viewStart = startOfMonth(subMonths(currentDate, Math.floor(monthsToShow / 2)));
  const viewEnd = endOfMonth(addMonths(currentDate, Math.ceil(monthsToShow / 2) - 1));
  const days = eachDayOfInterval({ start: viewStart, end: viewEnd });
  const totalDays = days.length;

  const dayWidth = zoomLevel === "week" ? 40 : zoomLevel === "month" ? 24 : 12;
  const todayIndex = days.findIndex(d => format(d, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd"));

  const getVisionColor = (visionId: string) => {
    return visions?.find(v => v.id === visionId)?.colorHex || "#8B5CF6";
  };

  const getTasksForGoal = (goalId: string) => {
    return tasks?.filter(t => t.goalId === goalId) || [];
  };

  const calculateProgress = (goalTasks: Task[]) => {
    if (goalTasks.length === 0) return 0;
    const completed = goalTasks.filter(t => t.status === "completed").length;
    return Math.round((completed / goalTasks.length) * 100);
  };

  const calculateBarPosition = (startDate: string, endDate: string) => {
    const start = max([parseISO(startDate), viewStart]);
    const end = min([parseISO(endDate), viewEnd]);
    
    if (start > viewEnd || end < viewStart) return null;

    const startIndex = differenceInDays(start, viewStart);
    const duration = differenceInDays(end, start) + 1;

    return {
      left: startIndex * dayWidth,
      width: duration * dayWidth,
    };
  };

  const goToPreviousMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  const zoomIn = () => {
    if (zoomLevel === "quarter") setZoomLevel("month");
    else if (zoomLevel === "month") setZoomLevel("week");
  };

  const zoomOut = () => {
    if (zoomLevel === "week") setZoomLevel("month");
    else if (zoomLevel === "month") setZoomLevel("quarter");
  };

  const isLoading = visionsLoading || goalsLoading;

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  const months = [];
  let currentMonth = viewStart;
  while (currentMonth <= viewEnd) {
    months.push(currentMonth);
    currentMonth = addMonths(currentMonth, 1);
  }

  return (
    <div className="p-8 max-w-full mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold">Timeline</h1>
          <p className="text-muted-foreground">Visualize your goals and tasks over time</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={zoomOut} disabled={zoomLevel === "quarter"} data-testid="button-zoom-out">
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Badge variant="secondary">{zoomLevel}</Badge>
          <Button variant="outline" size="icon" onClick={zoomIn} disabled={zoomLevel === "week"} data-testid="button-zoom-in">
            <ZoomIn className="w-4 h-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="outline" onClick={goToToday} data-testid="button-timeline-today">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={goToPreviousMonth} data-testid="button-timeline-prev">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-lg font-semibold min-w-[160px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </span>
          <Button variant="ghost" size="icon" onClick={goToNextMonth} data-testid="button-timeline-next">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <ScrollArea className="w-full">
            <div style={{ minWidth: totalDays * dayWidth + 200 }}>
              <div className="flex border-b sticky top-0 bg-card z-10">
                <div className="w-48 shrink-0 p-3 border-r font-medium">
                  Vision / Goal
                </div>
                <div className="flex-1 relative">
                  <div className="flex">
                    {months.map((month, i) => {
                      const monthDays = eachDayOfInterval({
                        start: max([startOfMonth(month), viewStart]),
                        end: min([endOfMonth(month), viewEnd]),
                      });
                      return (
                        <div 
                          key={i}
                          className="text-center text-sm font-medium py-2 border-r"
                          style={{ width: monthDays.length * dayWidth }}
                        >
                          {format(month, "MMM yyyy")}
                        </div>
                      );
                    })}
                  </div>
                  {todayIndex >= 0 && (
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-primary z-20"
                      style={{ left: todayIndex * dayWidth + dayWidth / 2 }}
                    />
                  )}
                </div>
              </div>

              {(!visions || visions.length === 0) ? (
                <div className="p-8 text-center text-muted-foreground">
                  No visions or goals to display. Create some to see them here!
                </div>
              ) : (
                visions?.map((vision) => {
                  const visionGoals = goals?.filter(g => g.visionId === vision.id) || [];
                  const visionBarPos = calculateBarPosition(vision.horizonStart, vision.horizonEnd);

                  return (
                    <div key={vision.id}>
                      <div className="flex border-b bg-muted/30">
                        <div className="w-48 shrink-0 p-3 border-r">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-8 h-8 rounded-md flex items-center justify-center"
                              style={{ backgroundColor: `${vision.colorHex}20` }}
                            >
                              <DynamicIcon 
                                name={vision.iconKey} 
                                className="w-4 h-4"
                                style={{ color: vision.colorHex }}
                              />
                            </div>
                            <span className="font-medium truncate text-sm">{vision.title}</span>
                          </div>
                        </div>
                        <div className="flex-1 relative h-12">
                          {visionBarPos && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className="absolute top-2 h-8 rounded-md cursor-pointer transition-opacity hover:opacity-80"
                                  style={{
                                    left: visionBarPos.left,
                                    width: visionBarPos.width,
                                    backgroundColor: `${vision.colorHex}40`,
                                    borderLeft: `3px solid ${vision.colorHex}`,
                                  }}
                                >
                                  <div className="px-2 py-1 text-xs font-medium truncate" style={{ color: vision.colorHex }}>
                                    {vision.title}
                                  </div>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-xs">
                                  <div className="font-medium">{vision.title}</div>
                                  <div>{format(parseISO(vision.horizonStart), "MMM d, yyyy")} - {format(parseISO(vision.horizonEnd), "MMM d, yyyy")}</div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </div>

                      {visionGoals.map((goal) => {
                        const goalTasks = getTasksForGoal(goal.id);
                        const progress = calculateProgress(goalTasks);
                        const goalBarPos = calculateBarPosition(goal.startDate, goal.endDate);

                        return (
                          <div key={goal.id} className="flex border-b">
                            <div className="w-48 shrink-0 p-3 pl-8 border-r">
                              <div className="flex items-center gap-2">
                                <div 
                                  className="w-6 h-6 rounded flex items-center justify-center"
                                  style={{ backgroundColor: `${goal.colorHex || vision.colorHex}20` }}
                                >
                                  <DynamicIcon 
                                    name={goal.iconKey || "Target"} 
                                    className="w-3 h-3"
                                    style={{ color: goal.colorHex || vision.colorHex }}
                                  />
                                </div>
                                <span className="text-sm truncate">{goal.title}</span>
                              </div>
                            </div>
                            <div className="flex-1 relative h-10">
                              {goalBarPos && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div
                                      className="absolute top-2 h-6 rounded cursor-pointer transition-opacity hover:opacity-80 overflow-hidden"
                                      style={{
                                        left: goalBarPos.left,
                                        width: goalBarPos.width,
                                        backgroundColor: `${goal.colorHex || vision.colorHex}30`,
                                      }}
                                    >
                                      <div 
                                        className="h-full transition-all"
                                        style={{
                                          width: `${progress}%`,
                                          backgroundColor: goal.colorHex || vision.colorHex,
                                          opacity: 0.7,
                                        }}
                                      />
                                      <div className="absolute inset-0 px-2 py-1 text-xs font-medium truncate flex items-center">
                                        <span style={{ color: goal.colorHex || vision.colorHex }}>{goal.title}</span>
                                      </div>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <div className="text-xs">
                                      <div className="font-medium">{goal.title}</div>
                                      <div>{format(parseISO(goal.startDate), "MMM d")} - {format(parseISO(goal.endDate), "MMM d, yyyy")}</div>
                                      <div>{progress}% complete ({goalTasks.filter(t => t.status === "completed").length}/{goalTasks.length} tasks)</div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
