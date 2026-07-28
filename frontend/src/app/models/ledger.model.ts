export interface Ledger {
  id: string;
  name: string;
  ledger_group_id: string | null;
  balance_type: string | null;
  opening_balance: number | null;
  opening_balance_date: string | null;
  description?: string;
  active: string;
  is_system: string;
  created_by: number | null;
  modified_by: number | null;
  created_date: string | null;
  modified_date: string | null;
}

export interface LedgerFormData {
  name: string;
  ledger_group_id?: string | null;
  balance_type?: string | null;
  opening_balance?: number | null;
  opening_balance_date?: string | null;
  description?: string;
  active?: string;
  created_by?: number;
  modified_by?: number;
  is_system?: string;
}
