import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreHorizontal, Calendar, Target, Pencil, Trash2 } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicIcon } from "@/components/icon-picker";
import { VisionForm } from "@/components/vision-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LifeVision, Goal } from "@shared/schema";

export default function VisionBoard() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingVision, setEditingVision] = useState<LifeVision | null>(null);
  const { toast } = useToast();

  const { data: visions, isLoading: visionsLoading } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/visions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visions"] });
      toast({ title: "Vision deleted" });
    },
  });

  const getGoalsForVision = (visionId: string) => {
    return goals?.filter(g => g.visionId === visionId) || [];
  };

  const calculateProgress = (visionGoals: Goal[]) => {
    if (visionGoals.length === 0) return 0;
    const completed = visionGoals.filter(g => g.status === "completed").length;
    return Math.round((completed / visionGoals.length) * 100);
  };

  if (visionsLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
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
          <h1 className="text-4xl font-bold">Life Vision</h1>
          <p className="text-muted-foreground mt-1">
            Where do you see yourself in 1-3 years?
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-vision">
              <Plus className="w-4 h-4 mr-2" />
              New Vision
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Create Life Vision</DialogTitle>
            </DialogHeader>
            <VisionForm 
              onSuccess={() => setCreateDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {visions && visions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Target className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No visions yet</h3>
            <p className="text-muted-foreground text-center max-w-sm mb-6">
              Start by creating your first life vision. Think about where you want to be in 1-3 years.
            </p>
            <Button onClick={() => setCreateDialogOpen(true)} data-testid="button-create-first-vision">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Vision
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visions?.map((vision) => {
            const visionGoals = getGoalsForVision(vision.id);
            const progress = calculateProgress(visionGoals);
            const daysRemaining = differenceInDays(new Date(vision.horizonEnd), new Date());

            return (
              <Card 
                key={vision.id} 
                className="relative overflow-visible group"
                data-testid={`vision-card-${vision.id}`}
              >
                <div 
                  className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                  style={{ backgroundColor: vision.colorHex }}
                />
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                  <div className="flex items-start gap-4">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${vision.colorHex}20` }}
                    >
                      <DynamicIcon 
                        name={vision.iconKey} 
                        className="w-6 h-6"
                        style={{ color: vision.colorHex }}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold leading-tight">{vision.title}</h3>
                      {vision.description && (
                        <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                          {vision.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="shrink-0"
                        data-testid={`button-vision-menu-${vision.id}`}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingVision(vision)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => deleteMutation.mutate(vision.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4 flex-wrap">
                    <Badge variant="secondary" className="gap-1.5">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(vision.horizonStart), "MMM yyyy")} - {format(new Date(vision.horizonEnd), "MMM yyyy")}
                    </Badge>
                    {daysRemaining > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {daysRemaining} days remaining
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {visionGoals.length} goal{visionGoals.length !== 1 ? "s" : ""}
                      </span>
                      <span className="font-medium">{progress}% complete</span>
                    </div>
                    <Progress 
                      value={progress} 
                      className="h-2"
                      style={{ 
                        ["--progress-background" as string]: vision.colorHex 
                      }}
                    />
                  </div>

                  {visionGoals.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {visionGoals.slice(0, 3).map((goal) => (
                        <Badge 
                          key={goal.id} 
                          variant="outline"
                          className="text-xs"
                          style={{ borderColor: goal.colorHex || vision.colorHex }}
                        >
                          {goal.title}
                        </Badge>
                      ))}
                      {visionGoals.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{visionGoals.length - 3} more
                        </Badge>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!editingVision} onOpenChange={(open) => !open && setEditingVision(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Vision</DialogTitle>
          </DialogHeader>
          {editingVision && (
            <VisionForm 
              vision={editingVision}
              onSuccess={() => setEditingVision(null)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
