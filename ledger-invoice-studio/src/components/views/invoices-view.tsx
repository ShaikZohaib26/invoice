"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Copy,
  Trash2,
  FileText,
  ChevronDown,
} from "lucide-react"
import { useStore, calcInvoiceTotals } from "@/lib/store"
import { useInvoiceFormStore, useInvoicePreviewStore } from "@/components/invoices/invoice-stores"
import { formatCurrency, formatDate } from "@/lib/utils"
import { StatusBadge } from "@/components/status-badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import type { InvoiceStatus } from "@/lib/types"

const filterTabs: { label: string; value: InvoiceStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Sent", value: "sent" },
  { label: "Draft", value: "draft" },
  { label: "Overdue", value: "overdue" },
]

type SortKey = "date-desc" | "date-asc" | "amount-desc" | "amount-asc"

export function InvoicesView() {
  const { invoices, clients, settings, deleteInvoice, duplicateInvoice, updateInvoiceStatus } =
    useStore()
  const openForm = useInvoiceFormStore((s) => s.open)
  const openPreview = useInvoicePreviewStore((s) => s.open)

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">("all")
  const [sortKey, setSortKey] = useState<SortKey>("date-desc")
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const getClient = (id: string) => clients.find((c) => c.id === id)

  const filtered = useMemo(() => {
    let list = invoices.filter((inv) => {
      if (statusFilter !== "all" && inv.status !== statusFilter) return false
      if (search) {
        const client = clients.find((c) => c.id === inv.clientId)
        const q = search.toLowerCase()
        return (
          inv.number.toLowerCase().includes(q) ||
          client?.name.toLowerCase().includes(q) ||
          client?.company.toLowerCase().includes(q)
        )
      }
      return true
    })
    list = [...list].sort((a, b) => {
      switch (sortKey) {
        case "date-asc":
          return new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime()
        case "date-desc":
          return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
        case "amount-asc":
          return calcInvoiceTotals(a).total - calcInvoiceTotals(b).total
        case "amount-desc":
          return calcInvoiceTotals(b).total - calcInvoiceTotals(a).total
      }
    })
    return list
  }, [invoices, clients, search, statusFilter, sortKey])

  const handleDuplicate = (id: string) => {
    duplicateInvoice(id)
    toast.success("Invoice duplicated as draft")
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteInvoice(deleteId)
      toast.success("Invoice deleted")
      setDeleteId(null)
    }
  }

  const handleQuickStatus = (id: string, status: InvoiceStatus) => {
    updateInvoiceStatus(id, status)
    toast.success(`Marked as ${status}`)
  }

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: invoices.length }
    for (const t of filterTabs) {
      if (t.value !== "all") c[t.value] = invoices.filter((i) => i.status === t.value).length
    }
    return c
  }, [invoices])

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {invoices.length} total · {counts.paid ?? 0} paid
          </p>
        </div>
        <Button onClick={() => openForm(null)} className="gap-2 h-10 shadow-sm">
          <Plus className="size-4" /> New Invoice
        </Button>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="flex flex-col sm:flex-row gap-3 mb-5"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by number, client, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10"
          />
        </div>
        <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
          <SelectTrigger className="w-full sm:w-48 h-10">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date-desc">Newest first</SelectItem>
            <SelectItem value="date-asc">Oldest first</SelectItem>
            <SelectItem value="amount-desc">Highest amount</SelectItem>
            <SelectItem value="amount-asc">Lowest amount</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Status tabs */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex items-center gap-1.5 mb-5 overflow-x-auto scrollbar-thin pb-1"
      >
        {filterTabs.map((tab) => {
          const active = statusFilter === tab.value
          return (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`relative flex items-center gap-2 px-3.5 h-9 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="invoice-tab-active"
                  className="absolute inset-0 rounded-lg bg-primary/10 border border-primary/20"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative">{tab.label}</span>
              <span
                className={`relative text-xs px-1.5 py-0.5 rounded-md ${
                  active ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                }`}
              >
                {counts[tab.value] ?? 0}
              </span>
            </button>
          )
        })}
      </motion.div>

      {/* List */}
      <Card className="shadow-sm overflow-hidden">
        {/* Desktop table header */}
        <div className="hidden md:grid grid-cols-[1.5fr_1fr_1fr_1fr_1fr_44px] gap-4 px-5 py-3 border-b bg-muted/40 text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <span>Invoice</span>
          <span>Client</span>
          <span>Issued</span>
          <span>Due</span>
          <span className="text-right">Amount</span>
          <span />
        </div>

        <div className="divide-y">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-16 text-center"
              >
                <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-muted mb-4">
                  <FileText className="size-6 text-muted-foreground" />
                </div>
                <p className="font-medium">No invoices found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Try adjusting your filters or create a new invoice.
                </p>
              </motion.div>
            )}
            {filtered.map((inv, i) => {
              const client = getClient(inv.clientId)
              const { total } = calcInvoiceTotals(inv)
              return (
                <motion.div
                  key={inv.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, delay: i * 0.02 }}
                  className="group grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_44px] gap-4 px-5 py-3.5 items-center hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => openPreview(inv.id)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                      <FileText className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{inv.number}</p>
                      <StatusBadge status={inv.status} className="md:hidden mt-1" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{client?.name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground truncate">{client?.company}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <span className="md:hidden text-xs">Issued: </span>
                    {formatDate(inv.issueDate)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <span className="md:hidden text-xs">Due: </span>
                    {formatDate(inv.dueDate)}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm tabular-nums">
                      {formatCurrency(total, settings.currencySymbol)}
                    </p>
                    <StatusBadge status={inv.status} className="hidden md:inline-flex mt-1" />
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 opacity-60 group-hover:opacity-100"
                        >
                          <ChevronDown className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem onClick={() => openPreview(inv.id)} className="gap-2">
                          <Eye className="size-3.5" /> View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openForm(inv.id)} className="gap-2">
                          <Pencil className="size-3.5" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(inv.id)} className="gap-2">
                          <Copy className="size-3.5" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs">Mark as</DropdownMenuLabel>
                        {inv.status !== "paid" && (
                          <DropdownMenuItem
                            onClick={() => handleQuickStatus(inv.id, "paid")}
                            className="gap-2"
                          >
                            <span className="size-2 rounded-full bg-emerald-500" /> Paid
                          </DropdownMenuItem>
                        )}
                        {inv.status !== "sent" && (
                          <DropdownMenuItem
                            onClick={() => handleQuickStatus(inv.id, "sent")}
                            className="gap-2"
                          >
                            <span className="size-2 rounded-full bg-amber-500" /> Sent
                          </DropdownMenuItem>
                        )}
                        {inv.status !== "draft" && (
                          <DropdownMenuItem
                            onClick={() => handleQuickStatus(inv.id, "draft")}
                            className="gap-2"
                          >
                            <span className="size-2 rounded-full bg-muted-foreground" /> Draft
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteId(inv.id)}
                          className="gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this invoice?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The invoice will be permanently removed from your
              records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
