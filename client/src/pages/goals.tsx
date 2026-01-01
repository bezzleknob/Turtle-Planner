import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreHorizontal, Calendar, CheckCircle2, Circle, Pause, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DynamicIcon } from "@/components/icon-picker";
import { GoalForm } from "@/components/goal-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Goal, LifeVision, Task } from "@shared/schema";

const statusConfig = {
  not_started: { label: "Not Started", icon: Circle, color: "text-muted-foreground" },
  in_progress: { label: "In Progress", icon: Circle, color: "text-blue-500" },
  completed: { label: "Completed", icon: CheckCircle2, color: "text-green-500" },
  on_hold: { label: "On Hold", icon: Pause, color: "text-yellow-500" },
};

export default function GoalsPage() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [filterVision, setFilterVision] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const { toast } = useToast();

  const { data: goals, isLoading } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: visions } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/goals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Goal deleted" });
    },
  });

  const getVisionForGoal = (visionId: string) => {
    return visions?.find(v => v.id === visionId);
  };

  const getTasksForGoal = (goalId: string) => {
    return tasks?.filter(t => t.goalId === goalId) || [];
  };

  const calculateProgress = (goalTasks: Task[]) => {
    if (goalTasks.length === 0) return 0;
    const completed = goalTasks.filter(t => t.status === "completed").length;
    return Math.round((completed / goalTasks.length) * 100);
  };

  const filteredGoals = goals?.filter(goal => {
    if (filterVision !== "all" && goal.visionId !== filterVision) return false;
    if (filterStatus !== "all" && goal.status !== filterStatus) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="text-3xl font-bold">Goals</h1>
          <p className="text-muted-foreground">Break your vision into achievable goals</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-goal">
              <Plus className="w-4 h-4 mr-2" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Goal</DialogTitle>
            </DialogHeader>
            <GoalForm onSuccess={() => setCreateDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-4 flex-wrap mb-6">
        <Select value={filterVision} onValueChange={setFilterVision}>
          <SelectTrigger className="w-48" data-testid="select-filter-vision">
            <SelectValue placeholder="Filter by vision" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Visions</SelectItem>
            {visions?.map(vision => (
              <SelectItem key={vision.id} value={vision.id}>{vision.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48" data-testid="select-filter-status">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {Object.entries(statusConfig).map(([key, config]) => (
              <SelectItem key={key} value={key}>{config.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="grid" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="grid" data-testid="tab-grid-view">Grid</TabsTrigger>
          <TabsTrigger value="list" data-testid="tab-list-view">List</TabsTrigger>
        </TabsList>

        <TabsContent value="grid">
          {filteredGoals && filteredGoals.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground mb-4">No goals found</p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGoals?.map((goal) => {
                const vision = getVisionForGoal(goal.visionId);
                const goalTasks = getTasksForGoal(goal.id);
                const progress = calculateProgress(goalTasks);
                const status = statusConfig[goal.status as keyof typeof statusConfig];
                const StatusIcon = status?.icon || Circle;

                return (
                  <Card 
                    key={goal.id} 
                    className="relative overflow-visible hover-elevate"
                    data-testid={`goal-card-${goal.id}`}
                  >
                    <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div 
                          className="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${goal.colorHex || vision?.colorHex || "#8B5CF6"}20` }}
                        >
                          <DynamicIcon 
                            name={goal.iconKey || "Target"} 
                            className="w-5 h-5"
                            style={{ color: goal.colorHex || vision?.colorHex }}
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{goal.title}</h3>
                          {vision && (
                            <p className="text-xs text-muted-foreground truncate">{vision.title}</p>
                          )}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="shrink-0">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditingGoal(goal)}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => deleteMutation.mutate(goal.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {goal.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{goal.description}</p>
                      )}
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className={status?.color}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {status?.label}
                        </Badge>
                        <Badge variant="secondary" className="gap-1">
                          <Calendar className="w-3 h-3" />
                          {goal.cadence}
                        </Badge>
                      </div>

                      <div className="text-xs text-muted-foreground">
                        {format(new Date(goal.startDate), "MMM d")} - {format(new Date(goal.endDate), "MMM d, yyyy")}
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>{goalTasks.length} tasks</span>
                          <span>{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardContent className="p-0">
              {filteredGoals?.map((goal, index) => {
                const vision = getVisionForGoal(goal.visionId);
                const goalTasks = getTasksForGoal(goal.id);
                const progress = calculateProgress(goalTasks);
                const status = statusConfig[goal.status as keyof typeof statusConfig];
                const StatusIcon = status?.icon || Circle;

                return (
                  <div 
                    key={goal.id}
                    className={`flex items-center gap-4 p-4 hover-elevate ${index !== 0 ? "border-t" : ""}`}
                  >
                    <div 
                      className="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${goal.colorHex || vision?.colorHex || "#8B5CF6"}20` }}
                    >
                      <DynamicIcon 
                        name={goal.iconKey || "Target"} 
                        className="w-5 h-5"
                        style={{ color: goal.colorHex || vision?.colorHex }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium">{goal.title}</h3>
                      <p className="text-sm text-muted-foreground">{vision?.title}</p>
                    </div>
                    <Badge variant="outline" className={status?.color}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {status?.label}
                    </Badge>
                    <div className="w-32">
                      <Progress value={progress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground mt-1">{progress}% complete</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditingGoal(goal)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => deleteMutation.mutate(goal.id)}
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!editingGoal} onOpenChange={(open) => !open && setEditingGoal(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Goal</DialogTitle>
          </DialogHeader>
          {editingGoal && (
            <GoalForm goal={editingGoal} onSuccess={() => setEditingGoal(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
