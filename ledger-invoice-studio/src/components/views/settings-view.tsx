"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Building2, Palette, Database, Check, RotateCcw, Download, Upload } from "lucide-react"
import { useTheme } from "next-themes"
import { useStore } from "@/lib/store"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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

const currencies = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "CAD", symbol: "$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "$", name: "Australian Dollar" },
]

export function SettingsView() {
  const { settings, updateSettings, clients, invoices, seedData } = useStore()
  const { theme, setTheme } = useTheme()
  const [form, setForm] = useState(settings)
  const [resetOpen, setResetOpen] = useState(false)

  const handleSave = () => {
    updateSettings(form)
    toast.success("Settings saved")
  }

  const handleExport = () => {
    const data = JSON.stringify({ clients, invoices, settings }, null, 2)
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `ledger-backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Data exported")
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        if (data.settings) updateSettings(data.settings)
        localStorage.setItem("invoice-app-storage", JSON.stringify({
          state: {
            clients: data.clients ?? [],
            invoices: data.invoices ?? [],
            settings: data.settings ?? settings,
            initialized: true,
          },
          version: 0,
        }))
        toast.success("Data imported — reloading...")
        setTimeout(() => window.location.reload(), 800)
      } catch {
        toast.error("Invalid backup file")
      }
    }
    reader.readAsText(file)
  }

  const handleReset = () => {
    localStorage.removeItem("invoice-app-storage")
    toast.success("All data cleared — reloading...")
    setTimeout(() => window.location.reload(), 800)
  }

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your company profile and preferences.
        </p>
      </motion.div>

      <div className="space-y-5">
        {/* Company */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <Card className="p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Building2 className="size-4.5" />
              </div>
              <div>
                <h3 className="font-semibold">Company Profile</h3>
                <p className="text-xs text-muted-foreground">Shown on your invoices</p>
              </div>
            </div>
            <div className="grid gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Invoice Prefix</Label>
                  <Input
                    value={form.invoicePrefix}
                    onChange={(e) =>
                      setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })
                    }
                    placeholder="INV"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Textarea
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Tax Rate (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    step="0.1"
                    value={form.taxRate}
                    onChange={(e) =>
                      setForm({ ...form, taxRate: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select
                    value={form.currency}
                    onValueChange={(v) => {
                      const cur = currencies.find((c) => c.code === v)
                      if (cur)
                        setForm({ ...form, currency: cur.code, currencySymbol: cur.symbol })
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          {c.symbol} {c.code} — {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-5">
              <Button onClick={handleSave}>Save changes</Button>
            </div>
          </Card>
        </motion.div>

        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Palette className="size-4.5" />
              </div>
              <div>
                <h3 className="font-semibold">Appearance</h3>
                <p className="text-xs text-muted-foreground">Choose your theme</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "light", label: "Light", preview: "bg-white border" },
                { value: "dark", label: "Dark", preview: "bg-zinc-900 border-zinc-800" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setTheme(opt.value)}
                  className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                    theme === opt.value
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-muted-foreground/40"
                  }`}
                >
                  <div className={`size-10 rounded-lg ${opt.preview} mb-3`} />
                  <p className="font-medium text-sm">{opt.label}</p>
                  {theme === opt.value && (
                    <div className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Data */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <Card className="p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Database className="size-4.5" />
              </div>
              <div>
                <h3 className="font-semibold">Data Management</h3>
                <p className="text-xs text-muted-foreground">
                  All data is stored locally in your browser
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="rounded-lg bg-muted/40 p-3 text-center">
                <p className="text-2xl font-bold">{invoices.length}</p>
                <p className="text-xs text-muted-foreground">Invoices</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 text-center">
                <p className="text-2xl font-bold">{clients.length}</p>
                <p className="text-xs text-muted-foreground">Clients</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 text-center">
                <p className="text-2xl font-bold">
                  {Math.round(
                    (JSON.stringify({ clients, invoices, settings }).length / 1024) * 10
                  ) / 10}
                </p>
                <p className="text-xs text-muted-foreground">KB used</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-3 text-center">
                <p className="text-2xl font-bold text-emerald-600">Offline</p>
                <p className="text-xs text-muted-foreground">Ready</p>
              </div>
            </div>
            <Separator className="mb-5" />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="size-4" /> Export backup
              </Button>
              <Button variant="outline" asChild className="gap-2">
                <label className="cursor-pointer">
                  <Upload className="size-4" /> Import backup
                  <input
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={handleImport}
                  />
                </label>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  seedData()
                  toast.success("Sample data refreshed")
                }}
                className="gap-2"
              >
                <RotateCcw className="size-4" /> Reload sample data
              </Button>
              <Button
                variant="outline"
                onClick={() => setResetOpen(true)}
                className="gap-2 text-destructive hover:text-destructive"
              >
                Reset all data
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all clients, invoices, and settings stored in this
              browser. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleReset}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Reset everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
