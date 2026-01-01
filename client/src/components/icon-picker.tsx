import { AVAILABLE_ICONS } from "@shared/schema";
import * as LucideIcons from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";

interface IconPickerProps {
  value: string;
  onChange: (icon: string) => void;
  color?: string;
}

export function IconPicker({ value, onChange, color = "#8B5CF6" }: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const CurrentIcon = LucideIcons[value as keyof typeof LucideIcons] as React.ComponentType<{ className?: string; style?: React.CSSProperties }>;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-12 h-12 p-0"
          data-testid="button-icon-picker"
        >
          {CurrentIcon && <CurrentIcon className="w-6 h-6" style={{ color }} />}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Choose an Icon</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-64">
          <div className="grid grid-cols-6 gap-2 p-2">
            {AVAILABLE_ICONS.map((iconName) => {
              const Icon = LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
              if (!Icon) return null;
              return (
                <Button
                  key={iconName}
                  variant={value === iconName ? "default" : "ghost"}
                  size="icon"
                  onClick={() => {
                    onChange(iconName);
                    setOpen(false);
                  }}
                  className="w-10 h-10"
                  data-testid={`icon-${iconName.toLowerCase()}`}
                >
                  <Icon className="w-5 h-5" />
                </Button>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export function DynamicIcon({ 
  name, 
  className, 
  style 
}: { 
  name: string; 
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = LucideIcons[name as keyof typeof LucideIcons] as React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  if (!Icon) return null;
  return <Icon className={className} style={style} />;
}
