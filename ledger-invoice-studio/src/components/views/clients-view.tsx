"use client"

import { useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Pencil, Trash2, Mail, Phone, MapPin, Building2, Search, Users } from "lucide-react"
import { useStore, calcInvoiceTotals } from "@/lib/store"
import { formatCurrency } from "@/lib/utils"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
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
import type { Client } from "@/lib/types"

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  address: "",
}

export function ClientsView() {
  const { clients, invoices, settings, addClient, updateClient, deleteClient } = useStore()
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const stats = useMemo(() => {
    const map: Record<string, { count: number; revenue: number }> = {}
    for (const inv of invoices) {
      const { total } = calcInvoiceTotals(inv)
      if (!map[inv.clientId]) map[inv.clientId] = { count: 0, revenue: 0 }
      map[inv.clientId].count++
      if (inv.status === "paid") map[inv.clientId].revenue += total
    }
    return map
  }, [invoices])

  const filtered = useMemo(() => {
    if (!search) return clients
    const q = search.toLowerCase()
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    )
  }, [clients, search])

  const openCreate = () => {
    setForm(emptyForm)
    setEditId(null)
    setFormOpen(true)
  }

  const openEdit = (client: Client) => {
    setForm({
      name: client.name,
      email: client.email,
      phone: client.phone,
      company: client.company,
      address: client.address,
    })
    setEditId(client.id)
    setFormOpen(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) {
      toast.error("Name is required")
      return
    }
    if (editId) {
      updateClient(editId, form)
      toast.success("Client updated")
    } else {
      addClient(form)
      toast.success("Client added")
    }
    setFormOpen(false)
  }

  const handleDelete = () => {
    if (deleteId) {
      const c = clients.find((x) => x.id === deleteId)
      deleteClient(deleteId)
      toast.success(`Deleted ${c?.name ?? "client"}`)
      setDeleteId(null)
    }
  }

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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {clients.length} {clients.length === 1 ? "client" : "clients"} in your address book
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 h-10 shadow-sm">
          <Plus className="size-4" /> Add Client
        </Button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="relative mb-5"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search clients by name, company, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-10 max-w-md"
        />
      </motion.div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-16 text-center">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-muted mb-4">
            <Users className="size-6 text-muted-foreground" />
          </div>
          <p className="font-medium">No clients found</p>
          <p className="text-sm text-muted-foreground mt-1">
            Add a client to start creating invoices.
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((client, i) => {
              const s = stats[client.id] ?? { count: 0, revenue: 0 }
              return (
                <motion.div
                  key={client.id}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                  whileHover={{ y: -4 }}
                >
                  <Card className="p-5 shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary font-semibold shrink-0">
                          {client.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{client.name}</p>
                          <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                            <Building2 className="size-3" />
                            {client.company || "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground"
                          onClick={() => openEdit(client)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteId(client.id)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-sm text-muted-foreground flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <Mail className="size-3.5 shrink-0" />
                        <span className="truncate">{client.email || "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="size-3.5 shrink-0" />
                        <span>{client.phone || "—"}</span>
                      </div>
                      {client.address && (
                        <div className="flex items-start gap-2">
                          <MapPin className="size-3.5 shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{client.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Invoices</p>
                        <p className="font-semibold">{s.count}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Paid revenue</p>
                        <p className="font-semibold tabular-nums">
                          {formatCurrency(s.revenue, settings.currencySymbol)}
                        </p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Form dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Client" : "Add Client"}</DialogTitle>
            <DialogDescription>
              {editId
                ? "Update the client's information."
                : "Add a new client to your address book."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Jane Doe"
                />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Acme Inc."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="jane@acme.com"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Main St, City, State 00000"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{editId ? "Save changes" : "Add client"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this client?</AlertDialogTitle>
            <AlertDialogDescription>
              All invoices associated with this client will also be deleted. This cannot be undone.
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
