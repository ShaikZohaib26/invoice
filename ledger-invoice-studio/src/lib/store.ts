"use client"

import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type { Invoice, Client, CompanySettings, InvoiceStatus } from "./types"
import { generateId, generateInvoiceNumber } from "./utils"

interface StoreState {
  clients: Client[]
  invoices: Invoice[]
  settings: CompanySettings
  initialized: boolean

  // Client actions
  addClient: (client: Omit<Client, "id" | "createdAt">) => string
  updateClient: (id: string, client: Partial<Client>) => void
  deleteClient: (id: string) => void

  // Invoice actions
  addInvoice: (invoice: Omit<Invoice, "id" | "createdAt" | "updatedAt" | "number">) => string
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void
  deleteInvoice: (id: string) => void
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void
  duplicateInvoice: (id: string) => string

  // Settings
  updateSettings: (settings: Partial<CompanySettings>) => void

  // Seed
  seedData: () => void
}

const defaultSettings: CompanySettings = {
  name: "Acme Studio",
  email: "hello@acmestudio.com",
  phone: "+1 (555) 012-3456",
  address: "123 Market Street, San Francisco, CA 94103",
  logo: "",
  currency: "USD",
  currencySymbol: "$",
  taxRate: 8.5,
  invoicePrefix: "INV",
}

function seedClients(): Client[] {
  const now = new Date().toISOString()
  return [
    {
      id: "client-1",
      name: "Sarah Johnson",
      email: "sarah@brightlabs.io",
      phone: "+1 (415) 555-0182",
      company: "Bright Labs Inc.",
      address: "440 Howard St, San Francisco, CA 94107",
      createdAt: now,
    },
    {
      id: "client-2",
      name: "Marcus Chen",
      email: "marcus@novatek.co",
      phone: "+1 (206) 555-0199",
      company: "Novatek Solutions",
      address: "1201 Third Ave, Seattle, WA 98101",
      createdAt: now,
    },
    {
      id: "client-3",
      name: "Elena Rodriguez",
      email: "elena@verdant.design",
      phone: "+1 (323) 555-0177",
      company: "Verdant Design Studio",
      address: "8430 Sunset Blvd, Los Angeles, CA 90069",
      createdAt: now,
    },
    {
      id: "client-4",
      name: "David Kim",
      email: "david@quantumforge.ai",
      phone: "+1 (512) 555-0144",
      company: "Quantum Forge AI",
      address: "98 San Jacinto Blvd, Austin, TX 78701",
      createdAt: now,
    },
  ]
}

function seedInvoices(): Invoice[] {
  const now = new Date()
  const isoNow = now.toISOString()
  const daysAgo = (n: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() - n)
    return d.toISOString().split("T")[0]
  }
  const daysAhead = (n: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() + n)
    return d.toISOString().split("T")[0]
  }

  return [
    {
      id: "inv-1",
      number: "INV-0001",
      clientId: "client-1",
      status: "paid",
      issueDate: daysAgo(45),
      dueDate: daysAgo(15),
      items: [
        { id: "i1", description: "UI/UX Design — Homepage Redesign", quantity: 1, rate: 3500 },
        { id: "i2", description: "Design System Components", quantity: 1, rate: 2200 },
      ],
      taxRate: 8.5,
      discount: 0,
      notes: "Thank you for your business!",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "inv-2",
      number: "INV-0002",
      clientId: "client-2",
      status: "paid",
      issueDate: daysAgo(30),
      dueDate: daysAgo(0),
      items: [
        { id: "i3", description: "Web Development — Landing Page", quantity: 1, rate: 4800 },
        { id: "i4", description: "API Integration", quantity: 8, rate: 150 },
      ],
      taxRate: 8.5,
      discount: 5,
      notes: "Project milestone 2 of 3.",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "inv-3",
      number: "INV-0003",
      clientId: "client-3",
      status: "sent",
      issueDate: daysAgo(10),
      dueDate: daysAhead(20),
      items: [
        { id: "i5", description: "Brand Identity Package", quantity: 1, rate: 5800 },
        { id: "i6", description: "Logo Variations & Guidelines", quantity: 1, rate: 1200 },
      ],
      taxRate: 8.5,
      discount: 0,
      notes: "Final deliverables to be sent upon payment.",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "inv-4",
      number: "INV-0004",
      clientId: "client-4",
      status: "overdue",
      issueDate: daysAgo(40),
      dueDate: daysAgo(10),
      items: [
        { id: "i7", description: "AI Chatbot Development", quantity: 1, rate: 8200 },
        { id: "i8", description: "Training & Fine-tuning", quantity: 12, rate: 180 },
      ],
      taxRate: 8.5,
      discount: 10,
      notes: "Please remit payment at your earliest convenience.",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "inv-5",
      number: "INV-0005",
      clientId: "client-1",
      status: "draft",
      issueDate: daysAgo(2),
      dueDate: daysAhead(28),
      items: [
        { id: "i9", description: "Monthly Retainer — Design Support", quantity: 1, rate: 3000 },
      ],
      taxRate: 8.5,
      discount: 0,
      notes: "",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: "inv-6",
      number: "INV-0006",
      clientId: "client-2",
      status: "sent",
      issueDate: daysAgo(5),
      dueDate: daysAhead(25),
      items: [
        { id: "i10", description: "Performance Optimization", quantity: 1, rate: 2400 },
        { id: "i11", description: "Database Refactoring", quantity: 6, rate: 160 },
      ],
      taxRate: 8.5,
      discount: 0,
      notes: "",
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ]
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      clients: [],
      invoices: [],
      settings: defaultSettings,
      initialized: false,

      addClient: (client) => {
        const id = generateId()
        const newClient: Client = {
          ...client,
          id,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ clients: [...state.clients, newClient] }))
        return id
      },

      updateClient: (id, client) => {
        set((state) => ({
          clients: state.clients.map((c) => (c.id === id ? { ...c, ...client } : c)),
        }))
      },

      deleteClient: (id) => {
        set((state) => ({
          clients: state.clients.filter((c) => c.id !== id),
          invoices: state.invoices.filter((inv) => inv.clientId !== id),
        }))
      },

      addInvoice: (invoice) => {
        const id = generateId()
        const count = get().invoices.length
        const now = new Date().toISOString()
        const prefix = get().settings.invoicePrefix
        const newInvoice: Invoice = {
          ...invoice,
          id,
          number: generateInvoiceNumber(prefix, count),
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({ invoices: [...state.invoices, newInvoice] }))
        return id
      },

      updateInvoice: (id, invoice) => {
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id
              ? { ...inv, ...invoice, updatedAt: new Date().toISOString() }
              : inv
          ),
        }))
      },

      deleteInvoice: (id) => {
        set((state) => ({ invoices: state.invoices.filter((inv) => inv.id !== id) }))
      },

      updateInvoiceStatus: (id, status) => {
        set((state) => ({
          invoices: state.invoices.map((inv) =>
            inv.id === id
              ? { ...inv, status, updatedAt: new Date().toISOString() }
              : inv
          ),
        }))
      },

      duplicateInvoice: (id) => {
        const inv = get().invoices.find((i) => i.id === id)
        if (!inv) return ""
        const newId = generateId()
        const count = get().invoices.length
        const prefix = get().settings.invoicePrefix
        const now = new Date().toISOString()
        const newInvoice: Invoice = {
          ...inv,
          id: newId,
          number: generateInvoiceNumber(prefix, count),
          status: "draft",
          issueDate: new Date().toISOString().split("T")[0],
          createdAt: now,
          updatedAt: now,
          items: inv.items.map((it) => ({ ...it, id: generateId() })),
        }
        set((state) => ({ invoices: [...state.invoices, newInvoice] }))
        return newId
      },

      updateSettings: (settings) => {
        set((state) => ({ settings: { ...state.settings, ...settings } }))
      },

      seedData: () => {
        const state = get()
        if (state.clients.length === 0 && state.invoices.length === 0) {
          set({ clients: seedClients(), invoices: seedInvoices(), initialized: true })
        } else {
          set({ initialized: true })
        }
      },
    }),
    {
      name: "invoice-app-storage",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        if (!persisted || typeof persisted !== "object") return persisted as StoreState
        const state = persisted as StoreState
        // v1 -> v2: clamp discount to a valid percentage range (0-100)
        if (version < 2 && Array.isArray(state.invoices)) {
          state.invoices = state.invoices.map((inv) => ({
            ...inv,
            discount: inv.discount > 100 ? 0 : inv.discount,
          }))
        }
        return state
      },
    }
  )
)

// Derived selectors / helpers
export function calcInvoiceTotals(invoice: Invoice) {
  const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.rate, 0)
  const discountAmount = (subtotal * invoice.discount) / 100
  const taxableAmount = subtotal - discountAmount
  const taxAmount = (taxableAmount * invoice.taxRate) / 100
  const total = taxableAmount + taxAmount
  return { subtotal, discountAmount, taxAmount, total }
}
