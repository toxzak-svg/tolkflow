// Type definitions for Tolk-Flow SDK

export interface TolkFlowConfig {
  network: 'mainnet' | 'testnet';
  apiKey?: string;
  subscriptionVaultAddress?: string;
  referralRegistryAddress?: string;
}

export interface Subscription {
  id: number;
  subscriber: string;
  amount: string;
  interval: number;
  lastPayment: number;
  nextPayment: number;
  isActive: boolean;
  totalPaid: string;
  referrer?: string;
  referralShare: number;
}

export interface SubscriptionParams {
  amount: string;
  interval: number;
  recipient?: string;
  referrer?: string;
  referralShare?: number;
}

export interface ReferralData {
  referee: string;
  referrer: string;
  timestamp: number;
  totalEarned: string;
  isActive: boolean;
}

export interface ReferrerStats {
  totalReferrals: number;
  totalEarnings: string;
  isVerified: boolean;
}

export interface ReferralParams {
  referrer: string;
  referralShare?: number;
}

export interface PaymentResult {
  success: boolean;
  txHash?: string;
  error?: string;
}

export interface SubscriptionStatus {
  isActive: boolean;
  isPaused: boolean;
  isPaymentDue: boolean;
  nextPayment: Date;
  totalPaid: string;
}
