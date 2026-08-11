"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, GripVertical, X } from "lucide-react"
import { useStore, calcInvoiceTotals } from "@/lib/store"
import { useInvoiceFormStore } from "./invoice-stores"
import { generateId, formatCurrency } from "@/lib/utils"
import type { Invoice, LineItem, InvoiceStatus } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

const emptyItem = (): LineItem => ({
  id: generateId(),
  description: "",
  quantity: 1,
  rate: 0,
})

function todayISO() {
  return new Date().toISOString().split("T")[0]
}
function plusDaysISO(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().split("T")[0]
}

export function InvoiceFormDialog() {
  const { isOpen, editId, close } = useInvoiceFormStore()

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto scrollbar-thin gap-0 p-0">
        {isOpen && <InvoiceFormBody key={editId ?? "new"} editId={editId} onClose={close} />}
      </DialogContent>
    </Dialog>
  )
}

function InvoiceFormBody({
  editId,
  onClose,
}: {
  editId: string | null
  onClose: () => void
}) {
  const { clients, invoices, settings, addInvoice, updateInvoice } = useStore()

  const existing = editId ? invoices.find((i) => i.id === editId) ?? null : null

  const [clientId, setClientId] = useState(existing?.clientId ?? clients[0]?.id ?? "")
  const [status, setStatus] = useState<InvoiceStatus>(existing?.status ?? "draft")
  const [issueDate, setIssueDate] = useState(existing?.issueDate ?? todayISO())
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? plusDaysISO(30))
  const [items, setItems] = useState<LineItem[]>(
    existing?.items?.length ? existing.items : [emptyItem()]
  )
  const [taxRate, setTaxRate] = useState(existing?.taxRate ?? settings.taxRate)
  const [discount, setDiscount] = useState(existing?.discount ?? 0)
  const [notes, setNotes] = useState(existing?.notes ?? "")

  const totals = calcInvoiceTotals({
    items,
    taxRate,
    discount,
  } as Invoice)

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  const addItem = () => setItems((prev) => [...prev, emptyItem()])
  const removeItem = (id: string) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev))

  const moveItem = (index: number, dir: -1 | 1) => {
    setItems((prev) => {
      const next = [...prev]
      const target = index + dir
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleSave = () => {
    if (!clientId) {
      toast.error("Please select a client")
      return
    }
    const validItems = items.filter((it) => it.description.trim() !== "")
    if (validItems.length === 0) {
      toast.error("Add at least one line item")
      return
    }

    const payload = {
      clientId,
      status,
      issueDate,
      dueDate,
      items: validItems,
      taxRate,
      discount,
      notes,
    }

    if (existing) {
      updateInvoice(existing.id, payload)
      toast.success("Invoice updated")
    } else {
      addInvoice(payload)
      toast.success("Invoice created")
    }
    onClose()
  }

  return (
    <>
      <DialogHeader className="px-6 pt-6 pb-4 border-b sticky top-0 bg-background z-10">
        <DialogTitle className="text-xl">
          {existing ? "Edit Invoice" : "Create Invoice"}
        </DialogTitle>
        <DialogDescription>
          {existing
            ? `Editing ${existing.number}`
            : "Fill in the details below to create a new invoice."}
        </DialogDescription>
      </DialogHeader>

      <div className="px-6 py-5 space-y-6">
        {/* Top row: client, status, dates */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} — {c.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as InvoiceStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Issue Date</Label>
            <Input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Due Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        {/* Line items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Line Items</Label>
            <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-1.5">
              <Plus className="size-3.5" /> Add item
            </Button>
          </div>

          <div className="rounded-xl border overflow-hidden">
            <div className="hidden sm:grid grid-cols-[28px_1fr_90px_110px_110px_36px] gap-2 px-3 py-2 bg-muted/50 text-xs font-medium text-muted-foreground">
              <span />
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            <div className="divide-y">
              <AnimatePresence initial={false}>
                {items.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-[28px_1fr_90px_110px_110px_36px] gap-2 items-center px-3 py-2.5"
                  >
                    <div className="hidden sm:flex items-center justify-center">
                      <button
                        className="text-muted-foreground/50 hover:text-foreground cursor-grab active:cursor-grabbing"
                        onClick={() => moveItem(idx, -1)}
                        title="Move up"
                      >
                        <GripVertical className="size-4" />
                      </button>
                    </div>
                    <Input
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      className="border-0 shadow-none focus-visible:ring-1"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, { quantity: Number(e.target.value) || 0 })
                      }
                      className="text-right border-0 shadow-none focus-visible:ring-1"
                    />
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(item.id, { rate: Number(e.target.value) || 0 })
                      }
                      className="text-right border-0 shadow-none focus-visible:ring-1"
                    />
                    <div className="text-right text-sm font-medium px-2 py-1">
                      {formatCurrency(item.quantity * item.rate, settings.currencySymbol)}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-muted-foreground hover:text-destructive"
                      onClick={() => removeItem(item.id)}
                    >
                      <X className="size-3.5" />
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Totals + adjustments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              placeholder="Payment terms, thank you note..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Tax (%)</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-2">
                <Label>Discount (%)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={discount}
                  onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                />
              </div>
            </div>
            <div className="rounded-xl border p-3 space-y-1.5 text-sm bg-muted/30">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal, settings.currencySymbol)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Discount ({discount}%)</span>
                  <span>−{formatCurrency(totals.discountAmount, settings.currencySymbol)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Tax ({taxRate}%)</span>
                <span>{formatCurrency(totals.taxAmount, settings.currencySymbol)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-1.5 border-t mt-1.5">
                <span>Total</span>
                <span>{formatCurrency(totals.total, settings.currencySymbol)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 px-6 py-4 border-t sticky bottom-0 bg-background">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>
          {existing ? "Save changes" : "Create invoice"}
        </Button>
      </div>
    </>
  )
}
