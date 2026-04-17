export interface Ledger {
  id?: number;
  ledger_name: string;
  category?: string;
  customer_category?: string;
  cat?: string;
  ledger_group?: string;
  gstin?: string;
  pan?: string;
  email?: string;
  mobile?: string;
  billing_address?: string;
  shipping_address?: string;
  credit_limit?: number;
  opening_balance?: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface LedgerFormData {
  ledger_name: string;
  category: string;
  customer_category: string;
  cat: string;
  ledger_group: string;
  gstin: string;
  pan: string;
  email: string;
  mobile: string;
  billing_address: string;
  shipping_address: string;
  credit_limit: number;
  opening_balance: number;
  status: string;
}