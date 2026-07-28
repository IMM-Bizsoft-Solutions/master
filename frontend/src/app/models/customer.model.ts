export interface NameContactInfo {
  title?: string;
  first_name: string;
  company_name?: string;
  middle_name?: string;
  last_name?: string;
  display_name?: string;
  email?: string;
  mobile_number?: string;
  fax?: string;
  website?: string;
  sub_customer?: boolean;
  parent_customer?: string;
  billing_address_customer?: boolean;
}

export interface SingleAddress {
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

export interface AddressInfo {
  billing_address?: SingleAddress;
  shipping_address?: SingleAddress;
  same_as_billing?: boolean;
}

export interface PaymentInfo {
  payment_method?: string;
  terms?: string;
  delivery_options?: string;
  language?: string;
  credit_limit?: number;
  bank_account_number?: string;
  IFSC_code?: string;
}

export interface AdditionalInfo {
  customer_type?: string;
  taxes?: string;
  opening_bal?: number;
  date?: any;
  business_id?: string;
  billing_rate?: number;
  terms?: string;
  account_number?: string;
  expense_category?: string;
}

export interface Customer {
  id: string;
  name_contact_info: NameContactInfo;
  address_info: AddressInfo | null;
  payment_info: PaymentInfo | null;
  additional_info: AdditionalInfo | null;
  active: string;
  key_group: string;
  ledger_id: string | null;
  created_by: number | null;
  modified_by: number | null;
  created_date: string | null;
  modified_date: string | null;
}

export interface CustomerFormData {
  name_contact_info: NameContactInfo;
  address_info?: AddressInfo;
  payment_info?: PaymentInfo;
  additional_info?: AdditionalInfo;
  active: string;
  key_group: string;
  created_by?: number;
  modified_by?: number;
}
