"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import {
  Wallet,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  FileText,
} from "lucide-react"
import { useStore, calcInvoiceTotals } from "@/lib/store"
import { useInvoiceFormStore, useInvoicePreviewStore } from "@/components/invoices/invoice-stores"
import { formatCurrency, formatDate } from "@/lib/utils"
import { StatusBadge } from "@/components/status-badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { View, InvoiceStatus } from "@/lib/types"
import type { LucideIcon } from "lucide-react"

function AnimatedNumber({ value, symbol }: { value: number; symbol: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0.4 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="tabular-nums"
    >
      {formatCurrency(value, symbol)}
    </motion.span>
  )
}

function StatCard({
  label,
  value,
  symbol,
  icon: Icon,
  trend,
  trendUp,
  accent,
  delay,
}: {
  label: string
  value: number
  symbol: string
  icon: LucideIcon
  trend: string
  trendUp: boolean
  accent: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
    >
      <Card className="relative overflow-hidden p-5 shadow-sm hover:shadow-md transition-shadow">
        <div
          className="absolute -right-6 -top-6 size-24 rounded-full opacity-[0.07] blur-2xl"
          style={{ background: accent }}
        />
        <div className="flex items-start justify-between">
          <div
            className="flex size-10 items-center justify-center rounded-xl"
            style={{ background: `${accent}1a`, color: accent }}
          >
            <Icon className="size-5" />
          </div>
          <div
            className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
              trendUp ? "text-emerald-600 bg-emerald-500/10" : "text-red-600 bg-red-500/10"
            }`}
          >
            {trendUp ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {trend}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight mt-0.5">
            <AnimatedNumber value={value} symbol={symbol} />
          </p>
        </div>
      </Card>
    </motion.div>
  )
}

export function Dashboard({ onNavigate }: { onNavigate: (v: View) => void }) {
  const { invoices, clients, settings } = useStore()
  const openForm = useInvoiceFormStore((s) => s.open)
  const openPreview = useInvoicePreviewStore((s) => s.open)

  const stats = useMemo(() => {
    let totalRevenue = 0
    let outstanding = 0
    let overdue = 0
    let draft = 0
    for (const inv of invoices) {
      const { total } = calcInvoiceTotals(inv)
      if (inv.status === "paid") totalRevenue += total
      if (inv.status === "sent" || inv.status === "overdue") outstanding += total
      if (inv.status === "overdue") overdue += total
      if (inv.status === "draft") draft += total
    }
    return { totalRevenue, outstanding, overdue, draft }
  }, [invoices])

  // Build monthly chart for last 6 months
  const chartData = useMemo(() => {
    const months: { month: string; revenue: number; outstanding: number }[] = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = d.toLocaleDateString("en-US", { month: "short" })
      let rev = 0
      let out = 0
      for (const inv of invoices) {
        const invDate = new Date(inv.issueDate)
        if (
          invDate.getFullYear() === d.getFullYear() &&
          invDate.getMonth() === d.getMonth()
        ) {
          const { total } = calcInvoiceTotals(inv)
          if (inv.status === "paid") rev += total
          else if (inv.status === "sent" || inv.status === "overdue") out += total
        }
      }
      months.push({ month: label, revenue: rev, outstanding: out })
    }
    return months
  }, [invoices])

  const recentInvoices = useMemo(
    () =>
      [...invoices]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [invoices]
  )

  const getClient = (id: string) => clients.find((c) => c.id === id)

  return (
    <div className="p-5 sm:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back — here&apos;s your billing overview.
          </p>
        </div>
        <Button onClick={() => openForm(null)} className="gap-2 h-10 shadow-sm">
          <Plus className="size-4" /> New Invoice
        </Button>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Revenue"
          value={stats.totalRevenue}
          symbol={settings.currencySymbol}
          icon={Wallet}
          trend="12.5%"
          trendUp
          accent="#10b981"
          delay={0}
        />
        <StatCard
          label="Outstanding"
          value={stats.outstanding}
          symbol={settings.currencySymbol}
          icon={Clock}
          trend="8.2%"
          trendUp
          accent="#f59e0b"
          delay={0.06}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          symbol={settings.currencySymbol}
          icon={AlertTriangle}
          trend="3.1%"
          trendUp={false}
          accent="#ef4444"
          delay={0.12}
        />
        <StatCard
          label="Drafts"
          value={stats.draft}
          symbol={settings.currencySymbol}
          icon={FileText}
          trend="Draft"
          trendUp
          accent="#6366f1"
          delay={0.18}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="p-5 shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Revenue Overview</h3>
                <p className="text-xs text-muted-foreground">Last 6 months</p>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Revenue</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500" />
                  <span className="text-muted-foreground">Outstanding</span>
                </div>
              </div>
            </div>
            <div className="h-64 -ml-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="outGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    tickFormatter={(v) => `${settings.currencySymbol}${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--border)",
                      background: "var(--popover)",
                      color: "var(--popover-foreground)",
                      fontSize: "13px",
                      boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
                    }}
                    formatter={(value: number) => formatCurrency(value, settings.currencySymbol)}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#revGrad)"
                    animationDuration={900}
                  />
                  <Area
                    type="monotone"
                    dataKey="outstanding"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fill="url(#outGrad)"
                    animationDuration={900}
                    animationBegin={150}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Status breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.26 }}
        >
          <Card className="p-5 shadow-sm h-full">
            <h3 className="font-semibold mb-1">By Status</h3>
            <p className="text-xs text-muted-foreground mb-4">Invoice distribution</p>
            <StatusBreakdown />
          </Card>
        </motion.div>
      </div>

      {/* Recent invoices */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.32 }}
      >
        <Card className="shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b">
            <div>
              <h3 className="font-semibold">Recent Invoices</h3>
              <p className="text-xs text-muted-foreground">Latest activity</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("invoices")}>
              View all
            </Button>
          </div>
          <div className="divide-y">
            {recentInvoices.length === 0 && (
              <div className="p-10 text-center text-sm text-muted-foreground">
                No invoices yet. Create your first one!
              </div>
            )}
            {recentInvoices.map((inv, i) => {
              const client = getClient(inv.clientId)
              const { total } = calcInvoiceTotals(inv)
              return (
                <motion.button
                  key={inv.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.36 + i * 0.04 }}
                  onClick={() => openPreview(inv.id)}
                  className="w-full flex items-center gap-4 p-4 hover:bg-muted/40 transition-colors text-left"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground shrink-0">
                    <FileText className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {client?.name ?? "Unknown client"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {inv.number} · {formatDate(inv.issueDate)}
                    </p>
                  </div>
                  <StatusBadge status={inv.status} className="hidden sm:inline-flex" />
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-sm tabular-nums">
                      {formatCurrency(total, settings.currencySymbol)}
                    </p>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </Card>
      </motion.div>
    </div>
  )
}

function StatusBreakdown() {
  const { invoices } = useStore()
  const counts = useMemo(() => {
    const c: Record<InvoiceStatus, number> = { draft: 0, sent: 0, paid: 0, overdue: 0 }
    for (const inv of invoices) c[inv.status]++
    return c
  }, [invoices])
  const total = invoices.length || 1

  const bars: { status: InvoiceStatus; color: string }[] = [
    { status: "paid", color: "bg-emerald-500" },
    { status: "sent", color: "bg-amber-500" },
    { status: "overdue", color: "bg-red-500" },
    { status: "draft", color: "bg-muted-foreground/40" },
  ]

  return (
    <div className="space-y-3.5">
      {bars.map(({ status, color }) => {
        const count = counts[status]
        const pct = (count / total) * 100
        return (
          <div key={status}>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="capitalize text-muted-foreground">{status}</span>
              <span className="font-medium">{count}</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${color}`}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
