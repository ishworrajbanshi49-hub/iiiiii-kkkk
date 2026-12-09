export type GameKey = 'ff' | 'pubg';
export type GameTitle = 'Free Fire' | 'PUBG Mobile';
export type OrderStatus = 'Pending' | 'Completed' | 'Rejected';
export type AuthProviderName = 'Gmail' | 'Facebook' | 'Email/Password';
export type AuthActionType = 'Sign Up' | 'Login';

export interface PackageItem {
  id: string;
  name: string;
  price: number;
  tag: string;
  amountLabel: string;
}

export interface UserSession {
  uid: string;
  name: string;
  email: string;
  emailVerified: boolean;
  provider: AuthProviderName;
}

export interface UserActivity {
  docId?: string;
  uid: string;
  name: string;
  email: string;
  provider: AuthProviderName;
  lastAction: AuthActionType;
  lastLoginAt: string;
  lastLoginMs: number;
}

export interface TopUpOrder {
  docId: string;
  orderId: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  game: GameTitle;
  packageName: string;
  price: number;
  playerUid: string;
  playerName: string;
  screenshot: string;
  status: OrderStatus;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface StoreConfig {
  siteName: string;
  address: string;
  esewaName: string;
  esewaNumber: string;
  whatsapp: string;
  email: string;
  quote: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
}
