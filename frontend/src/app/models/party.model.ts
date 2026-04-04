export interface Party {
  id?: number;
  party_name: string;
  category?: string;
  gstin?: string;
  pan?: string;
  billing_address?: string;
  shipping_address?: string;
  mobile?: string;
  email?: string;
  credit_limit?: number;
  opening_balance?: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface PartyFormData {
  party_name: string;
  category: string;
  gstin: string;
  pan: string;
  billing_address: string;
  shipping_address: string;
  mobile: string;
  email: string;
  credit_limit: number;
  opening_balance: number;
  status: string;
}