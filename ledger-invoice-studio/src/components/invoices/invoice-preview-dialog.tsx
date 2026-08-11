"use client"

import { motion } from "framer-motion"
import { Printer, X } from "lucide-react"
import { useStore, calcInvoiceTotals } from "@/lib/store"
import { useInvoicePreviewStore } from "./invoice-stores"
import { formatCurrency, formatDate } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"

export function InvoicePreviewDialog() {
  const { isOpen, invoiceId, close } = useInvoicePreviewStore()
  const { invoices, clients, settings } = useStore()

  const invoice = invoices.find((i) => i.id === invoiceId)
  const client = invoice ? clients.find((c) => c.id === invoice.clientId) : null

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto scrollbar-thin p-0 gap-0">
        <DialogTitle className="sr-only">Invoice Preview</DialogTitle>
        <DialogDescription className="sr-only">
          View and print the selected invoice.
        </DialogDescription>

        {/* Toolbar (hidden on print) */}
        <div className="no-print flex items-center justify-between px-6 py-3 border-b sticky top-0 bg-background z-10">
          <span className="text-sm font-medium text-muted-foreground">
            {invoice?.number} · Preview
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
              <Printer className="size-3.5" /> Print / PDF
            </Button>
            <Button variant="ghost" size="icon" className="size-8" onClick={close}>
              <X className="size-4" />
            </Button>
          </div>
        </div>

        {invoice && client && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="print-area p-8 sm:p-12"
          >
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 pb-8 border-b">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground font-semibold text-lg">
                    {settings.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold">{settings.name}</h2>
                    <p className="text-sm text-muted-foreground">{settings.email}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 max-w-xs leading-relaxed">
                  {settings.address}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{settings.phone}</p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-bold tracking-tight">INVOICE</p>
                <p className="text-sm font-medium mt-1">{invoice.number}</p>
                <div className="mt-4">
                  <StatusBadge status={invoice.status} />
                </div>
              </div>
            </div>

            {/* Bill to + dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
                  Bill To
                </p>
                <p className="font-semibold">{client.name}</p>
                <p className="text-sm text-muted-foreground">{client.company}</p>
                <p className="text-sm text-muted-foreground mt-1">{client.email}</p>
                <p className="text-sm text-muted-foreground">{client.phone}</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs">{client.address}</p>
              </div>
              <div className="sm:text-right">
                <div className="inline-block space-y-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Issue Date
                    </p>
                    <p className="text-sm font-medium">{formatDate(invoice.issueDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Due Date
                    </p>
                    <p className="text-sm font-medium">{formatDate(invoice.dueDate)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Items table */}
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 text-left">
                    <th className="px-4 py-3 font-medium text-muted-foreground">Description</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right w-20">Qty</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right w-28">Rate</th>
                    <th className="px-4 py-3 font-medium text-muted-foreground text-right w-32">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.description}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{item.quantity}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatCurrency(item.rate, settings.currencySymbol)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-medium">
                        {formatCurrency(item.quantity * item.rate, settings.currencySymbol)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            {(() => {
              const t = calcInvoiceTotals(invoice)
              return (
                <div className="flex justify-end mt-6">
                  <div className="w-full max-w-xs space-y-2 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="tabular-nums">
                        {formatCurrency(t.subtotal, settings.currencySymbol)}
                      </span>
                    </div>
                    {invoice.discount > 0 && (
                      <div className="flex justify-between text-muted-foreground">
                        <span>Discount ({invoice.discount}%)</span>
                        <span className="tabular-nums">
                          −{formatCurrency(t.discountAmount, settings.currencySymbol)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tax ({invoice.taxRate}%)</span>
                      <span className="tabular-nums">
                        {formatCurrency(t.taxAmount, settings.currencySymbol)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-semibold pt-2 border-t">
                      <span>Total</span>
                      <span className="tabular-nums">
                        {formatCurrency(t.total, settings.currencySymbol)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Notes */}
            {invoice.notes && (
              <div className="mt-8 pt-6 border-t">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
                  Notes
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">{invoice.notes}</p>
              </div>
            )}

            <div className="mt-10 pt-6 border-t text-center">
              <p className="text-xs text-muted-foreground">
                {settings.name} · {settings.email} · {settings.phone}
              </p>
            </div>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  )
}
