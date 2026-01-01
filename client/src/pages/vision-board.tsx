import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, MoreHorizontal, Calendar, Target, Pencil, Trash2, Type, Image as ImageIcon, FileText, X, Upload, GripVertical, Layers, LayoutGrid, Eraser, PenTool, Palette, Undo2, MousePointer } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DynamicIcon } from "@/components/icon-picker";
import { VisionForm } from "@/components/vision-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LifeVision, Goal, WhiteboardItem, WhiteboardStroke } from "@shared/schema";

const DRAWING_COLORS = [
  "#000000", "#374151", "#6B7280", 
  "#EF4444", "#F97316", "#EAB308",
  "#22C55E", "#14B8A6", "#3B82F6",
  "#8B5CF6", "#EC4899", "#F43F5E",
];

type DrawingTool = "select" | "pen" | "highlighter" | "eraser";

interface Point {
  x: number;
  y: number;
}

interface ActiveStroke {
  tool: DrawingTool;
  points: Point[];
  colorHex: string;
  strokeWidth: number;
  opacity: number;
}

function VisionCards() {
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
          <h2 className="text-2xl font-bold">Life Visions</h2>
          <p className="text-muted-foreground">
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
            <VisionForm onSuccess={() => setCreateDialogOpen(false)} />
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
              <Card key={vision.id} className="relative overflow-visible group" data-testid={`vision-card-${vision.id}`}>
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg" style={{ backgroundColor: vision.colorHex }} />
                <CardHeader className="flex flex-row items-start justify-between gap-4 pb-2">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${vision.colorHex}20` }}>
                      <DynamicIcon name={vision.iconKey} className="w-6 h-6" style={{ color: vision.colorHex }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl font-semibold leading-tight">{vision.title}</h3>
                      {vision.description && (
                        <p className="text-muted-foreground text-sm mt-1 line-clamp-2">{vision.description}</p>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-vision-menu-${vision.id}`}>
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingVision(vision)}>
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => deleteMutation.mutate(vision.id)} className="text-destructive">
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
                      <span className="text-sm text-muted-foreground">{daysRemaining} days remaining</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{visionGoals.length} goal{visionGoals.length !== 1 ? "s" : ""}</span>
                      <span className="font-medium">{progress}% complete</span>
                    </div>
                    <Progress value={progress} className="h-2" style={{ ["--progress-background" as string]: vision.colorHex }} />
                  </div>

                  {visionGoals.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {visionGoals.slice(0, 3).map((goal) => (
                        <Badge key={goal.id} variant="outline" className="text-xs" style={{ borderColor: goal.colorHex || vision.colorHex }}>
                          {goal.title}
                        </Badge>
                      ))}
                      {visionGoals.length > 3 && (
                        <Badge variant="outline" className="text-xs">+{visionGoals.length - 3} more</Badge>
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
          {editingVision && <VisionForm vision={editingVision} onSuccess={() => setEditingVision(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Whiteboard() {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [editingText, setEditingText] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [localPositions, setLocalPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [localSizes, setLocalSizes] = useState<Record<string, { width: number; height: number }>>({});

  const [currentTool, setCurrentTool] = useState<DrawingTool>("select");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeStroke, setActiveStroke] = useState<ActiveStroke | null>(null);

  const { data: items = [], isLoading } = useQuery<WhiteboardItem[]>({
    queryKey: ["/api/whiteboard-items"],
  });

  const { data: strokes = [] } = useQuery<WhiteboardStroke[]>({
    queryKey: ["/api/whiteboard-strokes"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Partial<WhiteboardItem>) => {
      return apiRequest("POST", "/api/whiteboard-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-items"] });
    },
    onError: () => {
      toast({ title: "Failed to create item", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & Partial<WhiteboardItem>) => {
      return apiRequest("PATCH", `/api/whiteboard-items/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-items"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/whiteboard-items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-items"] });
      setSelectedItem(null);
    },
  });

  const createStrokeMutation = useMutation({
    mutationFn: async (data: { tool: string; points: string; colorHex: string; strokeWidth: number; opacity: number }) => {
      return apiRequest("POST", "/api/whiteboard-strokes", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-strokes"] });
    },
  });

  const deleteStrokeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/whiteboard-strokes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-strokes"] });
    },
  });

  const clearAllStrokesMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/whiteboard-strokes");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/whiteboard-strokes"] });
    },
  });

  const drawStroke = useCallback((ctx: CanvasRenderingContext2D, points: Point[], color: string, width: number, opacity: number, isEraser: boolean = false) => {
    if (points.length < 2) return;
    
    ctx.save();
    
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = opacity / 100;
      ctx.strokeStyle = color;
    }
    
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    
    ctx.stroke();
    ctx.restore();
  }, []);

  useEffect(() => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    strokes.forEach((stroke) => {
      try {
        const points = JSON.parse(stroke.points) as Point[];
        const isEraser = stroke.tool === "eraser";
        drawStroke(ctx, points, stroke.colorHex, stroke.strokeWidth, stroke.opacity, isEraser);
      } catch {
        // Ignore invalid stroke data
      }
    });

    if (activeStroke && activeStroke.points.length > 1) {
      const isEraser = activeStroke.tool === "eraser";
      drawStroke(ctx, activeStroke.points, activeStroke.colorHex, activeStroke.strokeWidth, activeStroke.opacity, isEraser);
    }
  }, [strokes, activeStroke, drawStroke]);

  const handleAddText = () => {
    createMutation.mutate({
      itemType: "text",
      content: "Double-click to edit",
      positionX: 100 + Math.random() * 200,
      positionY: 100 + Math.random() * 200,
      width: 200,
      height: 100,
      fontSize: 16,
      zIndex: items.length + 1,
    });
  };

  const handleFileUpload = async (file: File) => {
    try {
      const response = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });

      if (!response.ok) throw new Error("Failed to get upload URL");

      const { uploadURL, objectPath } = await response.json();

      await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      const itemType = file.type.startsWith("image/") ? "image" : "pdf";

      createMutation.mutate({
        itemType,
        objectPath,
        content: file.name,
        positionX: 100 + Math.random() * 200,
        positionY: 100 + Math.random() * 200,
        width: itemType === "image" ? 300 : 200,
        height: itemType === "image" ? 200 : 250,
        zIndex: items.length + 1,
      });

      toast({ title: "File uploaded successfully" });
    } catch (error) {
      toast({ title: "Failed to upload file", variant: "destructive" });
    }
  };

  const handleMouseDown = useCallback((e: React.MouseEvent, item: WhiteboardItem) => {
    e.stopPropagation();
    setSelectedItem(item.id);

    const rect = (e.target as HTMLElement).closest("[data-whiteboard-item]")?.getBoundingClientRect();
    if (rect) {
      setDragging({
        id: item.id,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      });
    }
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(0, Math.round(e.clientX - canvasRect.left - dragging.offsetX + canvasRef.current.scrollLeft));
    const newY = Math.max(0, Math.round(e.clientY - canvasRect.top - dragging.offsetY + canvasRef.current.scrollTop));

    setLocalPositions(prev => ({
      ...prev,
      [dragging.id]: { x: newX, y: newY },
    }));
  }, [dragging]);

  const handleMouseUp = useCallback(() => {
    if (dragging && localPositions[dragging.id]) {
      const pos = localPositions[dragging.id];
      updateMutation.mutate({
        id: dragging.id,
        positionX: pos.x,
        positionY: pos.y,
      });
      setLocalPositions(prev => {
        const next = { ...prev };
        delete next[dragging.id];
        return next;
      });
    }
    setDragging(null);
  }, [dragging, localPositions, updateMutation]);

  const handleDoubleClick = (item: WhiteboardItem) => {
    if (item.itemType === "text") {
      setEditingText(item.id);
    }
  };

  const handleTextChange = (id: string, content: string) => {
    updateMutation.mutate({ id, content });
  };

  const handleCanvasClick = () => {
    if (currentTool === "select") {
      setSelectedItem(null);
      setEditingText(null);
    }
  };

  const getCanvasPoint = useCallback((e: React.MouseEvent | MouseEvent): Point | null => {
    const canvas = drawingCanvasRef.current;
    const container = canvasRef.current;
    if (!canvas || !container) return null;
    
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left + container.scrollLeft,
      y: e.clientY - rect.top + container.scrollTop,
    };
  }, []);

  const handleDrawingStart = useCallback((e: React.MouseEvent) => {
    if (currentTool === "select") return;
    
    const point = getCanvasPoint(e);
    if (!point) return;

    setIsDrawing(true);
    
    const opacity = currentTool === "highlighter" ? 40 : 100;
    const width = currentTool === "highlighter" ? strokeWidth * 3 : strokeWidth;
    
    setActiveStroke({
      tool: currentTool,
      points: [point],
      colorHex: currentTool === "eraser" ? "#FFFFFF" : strokeColor,
      strokeWidth: width,
      opacity,
    });
  }, [currentTool, strokeColor, strokeWidth, getCanvasPoint]);

  const handleDrawingMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !activeStroke) return;
    
    const point = getCanvasPoint(e);
    if (!point) return;

    setActiveStroke(prev => {
      if (!prev) return null;
      return {
        ...prev,
        points: [...prev.points, point],
      };
    });
  }, [isDrawing, activeStroke, getCanvasPoint]);

  const handleDrawingEnd = useCallback(() => {
    if (!isDrawing || !activeStroke || activeStroke.points.length < 2) {
      setIsDrawing(false);
      setActiveStroke(null);
      return;
    }

    createStrokeMutation.mutate({
      tool: activeStroke.tool,
      points: JSON.stringify(activeStroke.points),
      colorHex: activeStroke.colorHex,
      strokeWidth: activeStroke.strokeWidth,
      opacity: activeStroke.opacity,
    });

    setIsDrawing(false);
    setActiveStroke(null);
  }, [isDrawing, activeStroke, createStrokeMutation]);

  const handleResize = (id: string, direction: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = localSizes[id]?.width ?? item.width;
    const startHeight = localSizes[id]?.height ?? item.height;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newWidth = startWidth;
      let newHeight = startHeight;

      if (direction.includes("e")) newWidth = Math.max(100, startWidth + deltaX);
      if (direction.includes("s")) newHeight = Math.max(50, startHeight + deltaY);

      setLocalSizes(prev => ({
        ...prev,
        [id]: { width: newWidth, height: newHeight },
      }));
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      
      setLocalSizes(prev => {
        const size = prev[id];
        if (size) {
          updateMutation.mutate({ id, width: size.width, height: size.height });
        }
        const next = { ...prev };
        delete next[id];
        return next;
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading your vision board...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 p-4 border-b bg-background flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">Mind's Eye Canvas</h2>
          <p className="text-sm text-muted-foreground">Visualize your ideal life with drawings and images</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 border rounded-lg p-1">
            <Button
              variant={currentTool === "select" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setCurrentTool("select")}
              data-testid="button-tool-select"
              title="Select & Move"
            >
              <MousePointer className="w-4 h-4" />
            </Button>
            <Button
              variant={currentTool === "pen" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setCurrentTool("pen")}
              data-testid="button-tool-pen"
              title="Pen"
            >
              <PenTool className="w-4 h-4" />
            </Button>
            <Button
              variant={currentTool === "highlighter" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setCurrentTool("highlighter")}
              data-testid="button-tool-highlighter"
              title="Highlighter"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant={currentTool === "eraser" ? "secondary" : "ghost"}
              size="icon"
              onClick={() => setCurrentTool("eraser")}
              data-testid="button-tool-eraser"
              title="Eraser"
            >
              <Eraser className="w-4 h-4" />
            </Button>
          </div>

          {currentTool !== "select" && currentTool !== "eraser" && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-color-picker">
                  <div className="w-5 h-5 rounded-full border" style={{ backgroundColor: strokeColor }} />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-3" align="end">
                <div className="grid grid-cols-4 gap-2">
                  {DRAWING_COLORS.map((color) => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full border-2 ${strokeColor === color ? "border-primary" : "border-transparent"}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setStrokeColor(color)}
                      data-testid={`color-${color}`}
                    />
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          )}

          {currentTool !== "select" && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" data-testid="button-stroke-width">
                  {strokeWidth}px
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-3" align="end">
                <div className="space-y-2">
                  <div className="text-sm font-medium">Stroke Width</div>
                  <Slider
                    value={[strokeWidth]}
                    onValueChange={(v) => setStrokeWidth(v[0])}
                    min={1}
                    max={20}
                    step={1}
                  />
                </div>
              </PopoverContent>
            </Popover>
          )}

          <div className="w-px h-6 bg-border" />

          <Button variant="outline" size="sm" onClick={handleAddText} data-testid="button-add-text">
            <Type className="w-4 h-4 mr-2" />
            Text
          </Button>
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} data-testid="button-add-image">
            <ImageIcon className="w-4 h-4 mr-2" />
            Image
          </Button>
          
          {strokes.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => clearAllStrokesMutation.mutate()}
              data-testid="button-clear-drawing"
              title="Clear all drawings"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div
        ref={canvasRef}
        className="flex-1 relative overflow-auto bg-muted/30"
        style={{ 
          minHeight: "600px",
          cursor: currentTool === "select" ? "default" : currentTool === "eraser" ? "crosshair" : "crosshair",
        }}
        onMouseMove={(e) => {
          if (currentTool !== "select") {
            handleDrawingMove(e);
          } else {
            handleMouseMove(e);
          }
        }}
        onMouseUp={() => {
          if (currentTool !== "select") {
            handleDrawingEnd();
          } else {
            handleMouseUp();
          }
        }}
        onMouseLeave={() => {
          if (currentTool !== "select") {
            handleDrawingEnd();
          } else {
            handleMouseUp();
          }
        }}
        onClick={handleCanvasClick}
      >
        <div className="relative" style={{ width: "2000px", height: "1500px" }}>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, hsl(var(--muted-foreground) / 0.15) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          
          <canvas
            ref={drawingCanvasRef}
            width={2000}
            height={1500}
            className="absolute inset-0"
            style={{ 
              pointerEvents: currentTool === "select" ? "none" : "auto",
              zIndex: 10,
            }}
            onMouseDown={handleDrawingStart}
          />

          {items.length === 0 && strokes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 5 }}>
              <Card className="p-8 text-center max-w-md pointer-events-auto">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <PenTool className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Your Vision Board is Empty</h3>
                <p className="text-muted-foreground mb-4">
                  Draw, sketch, add images and text to visualize your dream life. Use the pen tool to start drawing!
                </p>
                <div className="flex gap-2 justify-center flex-wrap">
                  <Button onClick={() => setCurrentTool("pen")} variant="default" size="sm">
                    <PenTool className="w-4 h-4 mr-2" />
                    Start Drawing
                  </Button>
                  <Button onClick={handleAddText} variant="outline" size="sm">
                    <Type className="w-4 h-4 mr-2" />
                    Add Text
                  </Button>
                  <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Image
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {items.map((item) => {
            const localPos = localPositions[item.id];
            const localSize = localSizes[item.id];
            const displayX = localPos?.x ?? item.positionX;
            const displayY = localPos?.y ?? item.positionY;
            const displayWidth = localSize?.width ?? item.width;
            const displayHeight = localSize?.height ?? item.height;
            
            return (
            <div
              key={item.id}
              data-whiteboard-item
              data-testid={`whiteboard-item-${item.id}`}
              className={`absolute cursor-move group ${selectedItem === item.id ? "ring-2 ring-primary" : ""}`}
              style={{
                left: displayX,
                top: displayY,
                width: displayWidth,
                height: displayHeight,
                zIndex: item.zIndex,
              }}
              onMouseDown={(e) => handleMouseDown(e, item)}
              onDoubleClick={() => handleDoubleClick(item)}
              onClick={(e) => e.stopPropagation()}
            >
              {item.itemType === "text" && (
                <div className="w-full h-full p-3 rounded-lg bg-card border shadow-sm flex items-start">
                  {editingText === item.id ? (
                    <Textarea
                      autoFocus
                      value={item.content || ""}
                      onChange={(e) => handleTextChange(item.id, e.target.value)}
                      onBlur={() => setEditingText(null)}
                      className="w-full h-full resize-none border-0 bg-transparent focus-visible:ring-0"
                      style={{ fontSize: item.fontSize || 16 }}
                    />
                  ) : (
                    <p className="whitespace-pre-wrap break-words w-full" style={{ fontSize: item.fontSize || 16 }}>
                      {item.content}
                    </p>
                  )}
                </div>
              )}

              {item.itemType === "image" && (
                <div className="w-full h-full rounded-lg overflow-hidden shadow-lg bg-card border">
                  <img
                    src={item.objectPath || ""}
                    alt={item.content || "Vision image"}
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
              )}

              {item.itemType === "pdf" && (
                <div className="w-full h-full rounded-lg bg-card border shadow-sm flex flex-col items-center justify-center p-4">
                  <FileText className="w-12 h-12 text-muted-foreground mb-2" />
                  <p className="text-sm text-center truncate w-full">{item.content}</p>
                </div>
              )}

              <div className={`absolute -top-2 -left-2 cursor-grab ${selectedItem === item.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                <div className="w-6 h-6 rounded bg-primary text-primary-foreground flex items-center justify-center shadow">
                  <GripVertical className="w-4 h-4" />
                </div>
              </div>

              {selectedItem === item.id && (
                <>
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute -top-2 -right-2 w-6 h-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteMutation.mutate(item.id);
                    }}
                    data-testid={`button-delete-${item.id}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>

                  <div
                    className="absolute bottom-0 right-0 w-4 h-4 bg-primary cursor-se-resize rounded-tl"
                    onMouseDown={(e) => handleResize(item.id, "se", e)}
                  />
                </>
              )}
            </div>
          );
          })}
        </div>
      </div>
    </div>
  );
}

export default function VisionBoard() {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h1 className="text-3xl font-bold">Vision Board</h1>
        <p className="text-muted-foreground">Define your future and visualize your ideal life</p>
      </div>
      
      <Tabs defaultValue="whiteboard" className="flex-1 flex flex-col">
        <div className="px-4 border-b">
          <TabsList className="h-10">
            <TabsTrigger value="whiteboard" className="gap-2" data-testid="tab-whiteboard">
              <Layers className="w-4 h-4" />
              Mind's Eye
            </TabsTrigger>
            <TabsTrigger value="visions" className="gap-2" data-testid="tab-visions">
              <LayoutGrid className="w-4 h-4" />
              Life Visions
            </TabsTrigger>
          </TabsList>
        </div>
        
        <TabsContent value="whiteboard" className="flex-1 m-0">
          <Whiteboard />
        </TabsContent>
        
        <TabsContent value="visions" className="flex-1 m-0 overflow-auto">
          <VisionCards />
        </TabsContent>
      </Tabs>
    </div>
  );
}
