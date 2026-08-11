"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus } from "lucide-react"
import { useStore } from "@/lib/store"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { Dashboard } from "@/components/views/dashboard"
import { InvoicesView } from "@/components/views/invoices-view"
import { ClientsView } from "@/components/views/clients-view"
import { SettingsView } from "@/components/views/settings-view"
import { InvoiceFormDialog } from "@/components/invoices/invoice-form-dialog"
import { InvoicePreviewDialog } from "@/components/invoices/invoice-preview-dialog"
import { useInvoiceFormStore } from "@/components/invoices/invoice-stores"
import type { View } from "@/lib/types"

export default function Home() {
  const [view, setView] = useState<View>("dashboard")
  const seedData = useStore((s) => s.seedData)
  const openForm = useInvoiceFormStore((s) => s.open)

  useEffect(() => {
    seedData()
  }, [seedData])

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar currentView={view} onNavigate={setView} />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav currentView={view} onNavigate={setView} />
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              {view === "dashboard" && <Dashboard onNavigate={setView} />}
              {view === "invoices" && <InvoicesView />}
              {view === "clients" && <ClientsView />}
              {view === "settings" && <SettingsView />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating action button — mobile only */}
      <button
        onClick={() => openForm(null)}
        className="md:hidden fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 active:scale-95 transition-transform"
        aria-label="New invoice"
      >
        <Plus className="size-6" />
      </button>

      <InvoiceFormDialog />
      <InvoicePreviewDialog />
    </div>
  )
}
