export interface Item {
  id?: number;
  item_code: string;
  item_name: string;
  hsn_sac?: string;
  unit?: string;
  description?: string;
  purchase_rate?: number;
  sale_rate?: number;
  gst_percent?: number;
  opening_stock?: number;
  min_stock_level?: number;
  max_stock_level?: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface ItemFormData {
  item_code: string;
  item_name: string;
  hsn_sac: string;
  unit: string;
  description: string;
  purchase_rate: number;
  sale_rate: number;
  gst_percent: number;
  opening_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  status: string;
}