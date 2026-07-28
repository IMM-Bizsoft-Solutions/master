export interface Permission {
  feature_id: string;
  feature_name?: string;
  allow_view: string;
  allow_write: string;
  allow_delete: string;
  active?: boolean;
  allowWrite?: boolean;
  allowDelete?: boolean;
}

export interface Role {
  id?: string;
  role_code: string;
  role_name: string;
  active: string;
  created_time?: string;
  updated_time?: string;
  permissions: Permission[];
}

export interface RoleFormData {
  id?: string | null;
  role_code: string;
  role_name: string;
  active: string;
  permissions: PermissionFormData[];
}

export interface PermissionFormData {
  feature_id: string;
  allow_view: string;
  allow_write: string;
  allow_delete: string;
}

export interface AppFeature {
  id: string;
  feature_name: string;
  feature_url: string;
  feature_code: string;
  active: string;
  app_module_id: string;
  module_name?: string;
}

export interface AppModule {
  id: string;
  module_name: string;
  module_code: string;
  active: string;
  module_dis_order?: number;
}
