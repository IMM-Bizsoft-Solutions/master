export interface VoucherSequence {
  id?: string;
  voucherType: string;
  prefix: string;
  lastNumber: number;
  numberWidth: number;
  active: string;
  createdBy?: number;
  modifiedBy?: number;
  createdDate?: string;
  modifiedDate?: string;
}
