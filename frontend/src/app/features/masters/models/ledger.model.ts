export interface Ledger {
  id?: number;
  ledger_name: string;
  category?: string;
  ledger_group?: string;
  gstin?: string;
  pan?: string;
  email?: string;
  mobile?: string;
  opening_balance?: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface LedgerFormData {
  ledger_name: string;
  category: string;
  ledger_group: string;
  gstin: string;
  pan: string;
  email: string;
  mobile: string;
  opening_balance: number;
  status: string;
}