export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  createdAt: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  taxRate: number;
  discount: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanySettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  logo: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  invoicePrefix: string;
}

export type View = "dashboard" | "invoices" | "clients" | "settings";
