"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { LayoutDashboard, FileText, Users, Settings, Receipt, Moon, Sun, Plus } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import { useInvoiceFormStore } from "@/components/invoices/invoice-stores"
import type { View } from "@/lib/types"

const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "clients", label: "Clients", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
]

export function AppSidebar({
  currentView,
  onNavigate,
}: {
  currentView: View
  onNavigate: (v: View) => void
}) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const settings = useStore((s) => s.settings)
  const openForm = useInvoiceFormStore((s) => s.open)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col border-r bg-sidebar sticky top-0 h-screen">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b">
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Receipt className="size-5" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-semibold text-[15px]">Ledger</span>
          <span className="text-[11px] text-muted-foreground">Invoice Studio</span>
        </div>
      </div>

      {/* New Invoice button */}
      <div className="p-3">
        <Button
          onClick={() => openForm(null)}
          className="w-full justify-start gap-2 h-10 rounded-xl shadow-sm"
        >
          <Plus className="size-4" />
          New Invoice
        </Button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const active = currentView === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "relative w-full flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
              )}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-sidebar-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <Icon className="relative size-4 shrink-0" />
              <span className="relative">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t space-y-2">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-sidebar-accent/40">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-semibold">
            {settings.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{settings.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">{settings.email}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {mounted && theme === "dark" ? (
            <>
              <Sun className="size-4" /> Light mode
            </>
          ) : (
            <>
              <Moon className="size-4" /> Dark mode
            </>
          )}
        </Button>
      </div>
    </aside>
  )
}

