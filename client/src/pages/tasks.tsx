import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreHorizontal, Calendar, CheckCircle2, Circle, Clock, Flag, Pencil, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TaskForm } from "@/components/task-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Task, Goal, LifeVision } from "@shared/schema";

const priorityConfig = {
  low: { label: "Low", color: "text-muted-foreground", bg: "bg-muted" },
  medium: { label: "Medium", color: "text-blue-500", bg: "bg-blue-500/10" },
  high: { label: "High", color: "text-orange-500", bg: "bg-orange-500/10" },
  urgent: { label: "Urgent", color: "text-red-500", bg: "bg-red-500/10" },
};

const statusConfig = {
  todo: { label: "To Do", icon: Circle },
  in_progress: { label: "In Progress", icon: Clock },
  completed: { label: "Completed", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", icon: Circle },
};

export default function TasksPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterGoal, setFilterGoal] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [expandedGoals, setExpandedGoals] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: tasks, isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: visions } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/tasks/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "Task deleted" });
    },
  });

  const toggleComplete = (task: Task) => {
    const newStatus = task.status === "completed" ? "todo" : "completed";
    updateMutation.mutate({ id: task.id, status: newStatus });
  };

  const toggleGoalExpanded = (goalId: string) => {
    const newExpanded = new Set(expandedGoals);
    if (newExpanded.has(goalId)) {
      newExpanded.delete(goalId);
    } else {
      newExpanded.add(goalId);
    }
    setExpandedGoals(newExpanded);
  };

  const getGoal = (goalId: string) => goals?.find(g => g.id === goalId);
  const getVision = (visionId: string) => visions?.find(v => v.id === visionId);

  const filteredTasks = tasks?.filter(task => {
    if (filterGoal !== "all" && task.goalId !== filterGoal) return false;
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;
    return true;
  });

  const tasksByGoal = filteredTasks?.reduce((acc, task) => {
    if (!acc[task.goalId]) acc[task.goalId] = [];
    acc[task.goalId].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks and track progress</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-task">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Task</DialogTitle>
            </DialogHeader>
            <TaskForm onSuccess={() => setCreateDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4 flex-wrap mb-6">
        <Select value={filterGoal} onValueChange={setFilterGoal}>
          <SelectTrigger className="w-48" data-testid="select-filter-goal">
            <SelectValue placeholder="Filter by goal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Goals</SelectItem>
            {goals?.map(goal => (
              <SelectItem key={goal.id} value={goal.id}>{goal.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-48" data-testid="select-filter-priority">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            {Object.entries(priorityConfig).map(([key, config]) => (
              <SelectItem key={key} value={key}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(!tasksByGoal || Object.keys(tasksByGoal).length === 0) ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">No tasks found</p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Task
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(tasksByGoal).map(([goalId, goalTasks]) => {
            const goal = getGoal(goalId);
            const vision = goal ? getVision(goal.visionId) : null;
            const isExpanded = expandedGoals.has(goalId) || expandedGoals.size === 0;
            const completedCount = goalTasks.filter(t => t.status === "completed").length;

            return (
              <Card key={goalId}>
                <Collapsible open={isExpanded} onOpenChange={() => toggleGoalExpanded(goalId)}>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover-elevate rounded-t-lg">
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: goal?.colorHex || vision?.colorHex || "#8B5CF6" }}
                        />
                        <div className="flex-1">
                          <CardTitle className="text-base">{goal?.title || "Unassigned"}</CardTitle>
                          {vision && (
                            <p className="text-xs text-muted-foreground">{vision.title}</p>
                          )}
                        </div>
                        <Badge variant="secondary" size="sm">
                          {completedCount}/{goalTasks.length} done
                        </Badge>
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-1">
                        {goalTasks.map((task) => {
                          const priority = priorityConfig[task.priority as keyof typeof priorityConfig];
                          const isCompleted = task.status === "completed";

                          return (
                            <div 
                              key={task.id}
                              className={`flex items-center gap-3 p-3 rounded-md hover-elevate group ${isCompleted ? "opacity-60" : ""}`}
                              data-testid={`task-row-${task.id}`}
                            >
                              <Checkbox 
                                checked={isCompleted}
                                onCheckedChange={() => toggleComplete(task)}
                                data-testid={`checkbox-task-${task.id}`}
                              />
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium ${isCompleted ? "line-through text-muted-foreground" : ""}`}>
                                  {task.title}
                                </p>
                                {task.notes && (
                                  <p className="text-sm text-muted-foreground truncate">{task.notes}</p>
                                )}
                              </div>
                              
                              <div className="flex items-center gap-2 visibility-hidden group-hover:visibility-visible">
                                {task.dueDate && (
                                  <Badge variant="outline" className="gap-1 text-xs">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(task.dueDate), "MMM d")}
                                  </Badge>
                                )}
                                <Badge className={`gap-1 text-xs ${priority?.bg} ${priority?.color}`} variant="secondary">
                                  <Flag className="w-3 h-3" />
                                  {priority?.label}
                                </Badge>
                              </div>

                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setEditingTask(task)}>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => deleteMutation.mutate(task.id)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          {editingTask && (
            <TaskForm task={editingTask} onSuccess={() => setEditingTask(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
