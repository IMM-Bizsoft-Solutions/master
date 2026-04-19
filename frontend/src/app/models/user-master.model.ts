export interface UserMaster {
  id?: string | null;
  user_name: string | null;
  user_email: string | null;
  oauthid?: string | null;
  gender?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  profession?: string | null;
  nationality?: string | null;
  aca_qualification?: string | null;
  marital_status?: string | null;
  org_id?: string | null;
  created_by?: string | null;
  created_date?: string | null;
  modified_by?: string | null;
  modified_date?: string | null;
  active?: string;
  dob?: string | null;
  alt_email_id?: string | null;
  user_state?: string | null;
  user_type?: string;
  roles: UserRoleMap[];
}

export interface UserRoleMap {
  user_role_id: string;
  role_name?: string | null;
}

export interface UserMasterFormData {
  user: UserMaster;
  roles: UserRoleMapFormData[];
}

export interface UserRoleMapFormData {
  user_role_id: string;
}