export interface LedgerGroup {
  isNew: any;
  id: string;
  name: string;
  parent_id?: string | null;
  key_group?: string | null;
  balance_type?: string | null;
  active: string;
  created_by?: number | null;
  modified_by?: number | null;
  created_date?: string | null;
  modified_date?: string | null;
  is_system: string;
}

export interface LedgerGroupFormData {
  name: string;
  parent_id?: string | null;
  key_group?: string | null;
  balance_type?: string | null;
  active?: string;
  created_by?: number;
  modified_by?: number;
  is_system?: string;
}
