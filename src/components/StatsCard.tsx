import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    label: string;
  };
  icon: LucideIcon;
  className?: string;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
}

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  className,
  trend = "neutral",
  subtitle
}: StatsCardProps) {
  return (
    <Card className={cn("glass-card hover:card-hover transition-smooth", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-card-foreground mb-1">{value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mb-2">{subtitle}</p>
        )}
        {change && (
          <div className="flex items-center space-x-2">
            <Badge 
              variant={trend === "up" ? "default" : trend === "down" ? "destructive" : "secondary"}
              className="text-xs"
            >
              {change.value > 0 ? "+" : ""}{change.value}%
            </Badge>
            <span className="text-xs text-muted-foreground">{change.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
