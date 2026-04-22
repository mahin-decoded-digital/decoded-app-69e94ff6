export type Role = 'attendee' | 'owner' | 'trainer' | 'steward' | 'vendor' | 'admin';

export type ActionType = 
  | 'check_in' 
  | 'gated_access' 
  | 'swinger_pickup' 
  | 'swinger_redeem' 
  | 'vendor_payment'
  | 'staff_credit';

export interface User {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: Role;
  walletBalance: number;
  isVerified: boolean;
  hasPickedUpSwinger: boolean;
  hasRedeemedSwinger: boolean;
  createdAt: string;
}

export interface Location {
  id: string;
  name: string;
  type: ActionType;
  requiredRoles?: Role[];
  tokenValue?: number;
  description: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  timestamp: string;
  locationId?: string;
}

export interface CheckIn {
  id: string;
  userId: string;
  locationId: string;
  timestamp: string;
  success: boolean;
  message?: string;
}
