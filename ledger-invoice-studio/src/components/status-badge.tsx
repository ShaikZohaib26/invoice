"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { InvoiceStatus } from "@/lib/types"

const statusConfig: Record<InvoiceStatus, { label: string; className: string; dot: string }> = {
  draft: {
    label: "Draft",
    className: "bg-muted text-muted-foreground border-transparent",
    dot: "bg-muted-foreground",
  },
  sent: {
    label: "Sent",
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  overdue: {
    label: "Overdue",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    dot: "bg-red-500",
  },
}

export function StatusBadge({ status, className }: { status: InvoiceStatus; className?: string }) {
  const config = statusConfig[status]
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", config.className, className)}>
      <span className={cn("size-1.5 rounded-full", config.dot)} />
      {config.label}
    </Badge>
  )
}

export function getStatusConfig(status: InvoiceStatus) {
  return statusConfig[status]
}
