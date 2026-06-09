export interface SystemSetting {
  id?: string;
  keyName: string;
  keyValue: string;
  keyType?: string;
  active: string;
  createdBy?: number;
  createdDate?: string;
  modifiedBy?: number;
  modifiedDate?: string;
  sysModule: string;
}
