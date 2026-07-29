export type BusinessTypeId = "water" | "gas" | "milk" | "medicine" | "other";

export interface BusinessTypeInfo {
  id: BusinessTypeId;
  label: string;
  icon: string;
  unit: string;
  cycle: number;
}

export interface Profile {
  id: string;
  business_name: string;
  business_type: BusinessTypeId;
  created_at?: string;
}

export interface Customer {
  id: string;
  owner_id: string;
  name: string;
  phone: string;
  cycle_days: number;
  price: number;
  last_delivered: string;
  balance_due: number;
  location?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at?: string;
}

export interface CustomerDraft {
  name: string;
  phone: string;
  cycle_days: number;
  price: number;
  location?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}
