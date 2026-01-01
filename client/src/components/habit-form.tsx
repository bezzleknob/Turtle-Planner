import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ColorPicker } from "@/components/color-picker";
import { IconPicker } from "@/components/icon-picker";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Habit, InsertHabit, LifeVision, Goal } from "@shared/schema";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  habitType: z.enum(["binary", "quantitative"]),
  targetValue: z.number().min(1),
  unitLabel: z.string().optional(),
  frequency: z.string(),
  colorHex: z.string(),
  iconKey: z.string(),
  visionId: z.string().optional(),
  goalId: z.string().optional(),
  displayOrder: z.number().default(0),
});

interface HabitFormProps {
  habit?: Habit;
  onSuccess: () => void;
}

export function HabitForm({ habit, onSuccess }: HabitFormProps) {
  const { toast } = useToast();

  const { data: visions } = useQuery<LifeVision[]>({
    queryKey: ["/api/visions"],
  });

  const { data: goals } = useQuery<Goal[]>({
    queryKey: ["/api/goals"],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: habit?.name || "",
      description: habit?.description || "",
      habitType: (habit?.habitType as "binary" | "quantitative") || "binary",
      targetValue: habit?.targetValue || 1,
      unitLabel: habit?.unitLabel || "",
      frequency: habit?.frequency || "daily",
      colorHex: habit?.colorHex || "#22C55E",
      iconKey: habit?.iconKey || "Star",
      visionId: habit?.visionId || "__none__",
      goalId: habit?.goalId || "__none__",
      displayOrder: habit?.displayOrder || 0,
    },
  });

  const habitType = form.watch("habitType");

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof formSchema>) => {
      const data: InsertHabit = {
        ...values,
        description: values.description || null,
        unitLabel: values.unitLabel || null,
        visionId: values.visionId === "__none__" ? null : (values.visionId || null),
        goalId: values.goalId === "__none__" ? null : (values.goalId || null),
      };
      if (habit) {
        await apiRequest("PATCH", `/api/habits/${habit.id}`, data);
      } else {
        await apiRequest("POST", "/api/habits", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({ title: habit ? "Habit updated" : "Habit created" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Something went wrong", variant: "destructive" });
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
        <div className="flex items-start gap-4">
          <FormField
            control={form.control}
            name="iconKey"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Icon</FormLabel>
                <FormControl>
                  <IconPicker 
                    value={field.value} 
                    onChange={field.onChange}
                    color={form.watch("colorHex")}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Exercise, Read, Meditate" 
                    data-testid="input-habit-name"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Optional details about this habit..."
                  className="resize-none"
                  rows={2}
                  data-testid="input-habit-description"
                  {...field}
                />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="habitType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tracking Type</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="binary" id="binary" />
                    <label htmlFor="binary" className="text-sm font-medium cursor-pointer">
                      Yes/No (e.g., No sugar today)
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="quantitative" id="quantitative" />
                    <label htmlFor="quantitative" className="text-sm font-medium cursor-pointer">
                      Measurable (e.g., 30 min workout)
                    </label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormDescription>
                {habitType === "binary" 
                  ? "Track whether you completed the habit each day"
                  : "Track progress toward a daily target (partial credit possible)"
                }
              </FormDescription>
            </FormItem>
          )}
        />

        {habitType === "quantitative" && (
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="targetValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Daily Target</FormLabel>
                  <FormControl>
                    <Input 
                      type="number"
                      min={1}
                      placeholder="30"
                      data-testid="input-habit-target"
                      value={field.value}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="unitLabel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unit</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="minutes, pages, etc."
                      data-testid="input-habit-unit"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="visionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Link to Vision (optional)</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select vision" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {visions?.map(vision => (
                      <SelectItem key={vision.id} value={vision.id}>
                        {vision.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="goalId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Link to Goal (optional)</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {goals?.map(goal => (
                      <SelectItem key={goal.id} value={goal.id}>
                        {goal.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="colorHex"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Color</FormLabel>
              <FormControl>
                <ColorPicker value={field.value} onChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={mutation.isPending} data-testid="button-save-habit">
            {mutation.isPending ? "Saving..." : habit ? "Update Habit" : "Create Habit"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
