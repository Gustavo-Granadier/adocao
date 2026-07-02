import type React from "react";
import { Badge } from "@/components/ui/badge";
import { getStatusMeta, type StatusKind, type StatusValue } from "@/lib/status";
import { cn } from "@/lib/utils";

export function StatusBadge({
  children,
  className,
  kind,
  status,
  ...props
}: {
  children?: React.ReactNode;
  className?: string;
  kind: StatusKind;
  status: StatusValue;
} & React.ComponentProps<typeof Badge>) {
  const meta = getStatusMeta(kind, status);

  return (
    <Badge className={cn("rounded-full", meta.className, className)} {...props}>
      {children ?? meta.label}
    </Badge>
  );
}
