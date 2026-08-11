"use client"

import { create } from "zustand"

interface InvoiceFormState {
  isOpen: boolean
  editId: string | null
  open: (editId: string | null) => void
  close: () => void
}

export const useInvoiceFormStore = create<InvoiceFormState>((set) => ({
  isOpen: false,
  editId: null,
  open: (editId) => set({ isOpen: true, editId }),
  close: () => set({ isOpen: false, editId: null }),
}))

interface InvoicePreviewState {
  isOpen: boolean
  invoiceId: string | null
  open: (id: string) => void
  close: () => void
}

export const useInvoicePreviewStore = create<InvoicePreviewState>((set) => ({
  isOpen: false,
  invoiceId: null,
  open: (id) => set({ isOpen: true, invoiceId: id }),
  close: () => set({ isOpen: false, invoiceId: null }),
}))
