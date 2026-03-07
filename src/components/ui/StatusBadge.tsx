import { cn, statusColor, severityColor } from "@/lib/utils";

interface StatusBadgeProps {
  value: string;
  type?: "status" | "severity";
}

export default function StatusBadge({
  value,
  type = "status",
}: StatusBadgeProps) {
  const colorFn = type === "severity" ? severityColor : statusColor;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
        colorFn(value)
      )}
    >
      {value}
    </span>
  );
}
