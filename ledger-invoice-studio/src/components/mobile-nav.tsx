"use client"

import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  Receipt,
  Menu,
  Plus,
  Moon,
  Sun,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useStore } from "@/lib/store"
import { useInvoiceFormStore } from "@/components/invoices/invoice-stores"
import { cn } from "@/lib/utils"
import type { View } from "@/lib/types"

const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "clients", label: "Clients", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
]

export function MobileNav({
  currentView,
  onNavigate,
}: {
  currentView: View
  onNavigate: (v: View) => void
}) {
  const [open, setOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const settings = useStore((s) => s.settings)
  const openForm = useInvoiceFormStore((s) => s.open)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  const handleNavigate = (v: View) => {
    onNavigate(v)
    setOpen(false)
  }

  return (
    <div className="md:hidden sticky top-0 z-40 flex items-center justify-between h-14 px-4 border-b bg-background/80 backdrop-blur-md">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="size-9">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0 flex flex-col">
          <SheetHeader className="px-5 py-4 border-b">
            <SheetTitle className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Receipt className="size-4.5" />
              </div>
              Ledger
            </SheetTitle>
            <SheetDescription className="sr-only">
              Navigation menu
            </SheetDescription>
          </SheetHeader>
          <div className="p-3">
            <Button
              onClick={() => {
                openForm(null)
                setOpen(false)
              }}
              className="w-full justify-start gap-2 h-10"
            >
              <Plus className="size-4" /> New Invoice
            </Button>
          </div>
          <nav className="px-3 space-y-1 flex-1">
            {navItems.map((item) => {
              const active = currentView === item.id
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={cn(
                    "relative w-full flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </button>
              )
            })}
          </nav>
          <div className="p-3 border-t">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-sidebar-accent/40 mb-2">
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
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Receipt className="size-4" />
        </div>
        <span className="font-semibold">Ledger</span>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </Button>
    </div>
  )
}
