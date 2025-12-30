# Tolk-Flow SDK API Reference

## Installation

```bash
npm install tolk-flow
```

## Quick Start

```typescript
import { TolkFlowSDK } from 'tolk-flow';

const sdk = new TolkFlowSDK({
  network: 'testnet',
  apiKey: 'your-toncenter-api-key',
  subscriptionVaultAddress: 'EQD...',
  referralRegistryAddress: 'EQD...'
});
```

## Configuration

### TolkFlowConfig

```typescript
interface TolkFlowConfig {
  network: 'mainnet' | 'testnet';
  apiKey?: string;
  subscriptionVaultAddress?: string;
  referralRegistryAddress?: string;
}
```

**Parameters:**

- `network` - TON network to connect to
- `apiKey` - TONCenter API key (optional, but recommended)
- `subscriptionVaultAddress` - Deployed SubscriptionVault contract address
- `referralRegistryAddress` - Deployed ReferralRegistry contract address

## Subscription Methods

### createSubscription()

Creates a new recurring subscription.

```typescript
async createSubscription(params: SubscriptionParams): Promise<PaymentResult>
```

**Parameters:**

```typescript
interface SubscriptionParams {
  amount: string;        // Amount in nanotons
  interval: number;      // Interval in seconds
  recipient?: string;    // Recipient address (defaults to vault)
  referrer?: string;     // Referrer address (optional)
  referralShare?: number; // Referral percentage 0-50 (default: 0)
}
```

**Returns:**

```typescript
interface PaymentResult {
  success: boolean;
  txHash?: string;
  error?: string;
}
```

**Example:**

```typescript
const result = await sdk.createSubscription({
  amount: '1000000000', // 1 TON
  interval: 30 * 24 * 60 * 60, // 30 days
  referrer: 'EQD...', // Optional
  referralShare: 10 // 10% to referrer
});

if (result.success) {
  console.log('Subscription created:', result.txHash);
}
```

### checkStatus()

Checks the status of a subscription.

```typescript
async checkStatus(subscriber: string): Promise<SubscriptionStatus>
```

**Parameters:**
- `subscriber` - Address of the subscriber

**Returns:**

```typescript
interface SubscriptionStatus {
  isActive: boolean;
  isPaused: boolean;
  isPaymentDue: boolean;
  nextPayment: Date;
  totalPaid: string;
}
```

**Example:**

```typescript
const status = await sdk.checkStatus('EQD...');

console.log('Active:', status.isActive);
console.log('Next payment:', status.nextPayment);
console.log('Total paid:', status.totalPaid, 'nanotons');
```

### isPaymentDue()

Checks if a payment is currently due.

```typescript
async isPaymentDue(subscriber: string): Promise<boolean>
```

**Parameters:**
- `subscriber` - Address of the subscriber

**Returns:**
- `boolean` - true if payment is due

**Example:**

```typescript
const isDue = await sdk.isPaymentDue('EQD...');

if (isDue) {
  await sdk.processPayment('EQD...');
}
```

### processPayment()

Processes a due subscription payment.

```typescript
async processPayment(subscriber: string): Promise<PaymentResult>
```

**Parameters:**
- `subscriber` - Address of the subscriber

**Returns:**
- `PaymentResult` - Transaction result

**Example:**

```typescript
const result = await sdk.processPayment('EQD...');

if (result.success) {
  console.log('Payment processed:', result.txHash);
} else {
  console.error('Payment failed:', result.error);
}
```

### cancelSubscription()

Cancels an active subscription.

```typescript
async cancelSubscription(subscriber: string): Promise<PaymentResult>
```

**Parameters:**
- `subscriber` - Address of the subscriber

**Returns:**
- `PaymentResult` - Transaction result

**Example:**

```typescript
const result = await sdk.cancelSubscription('EQD...');

if (result.success) {
  console.log('Subscription cancelled');
}
```

## Referral Methods

### registerReferral()

Registers a referral relationship.

```typescript
async registerReferral(referee: string, params: ReferralParams): Promise<PaymentResult>
```

**Parameters:**

```typescript
interface ReferralParams {
  referrer: string;
  referralShare?: number; // 0-50
}
```

**Returns:**
- `PaymentResult` - Transaction result

**Example:**

```typescript
const result = await sdk.registerReferral('EQD...referee', {
  referrer: 'EQD...referrer',
  referralShare: 15 // 15% commission
});
```

### getReferrer()

Gets the referrer for a user.

```typescript
async getReferrer(referee: string): Promise<string | null>
```

**Parameters:**
- `referee` - Address of the referred user

**Returns:**
- `string | null` - Referrer address or null

**Example:**

```typescript
const referrer = await sdk.getReferrer('EQD...');

if (referrer) {
  console.log('Referred by:', referrer);
}
```

### getReferralData()

Gets complete referral data for a user.

```typescript
async getReferralData(referee: string): Promise<ReferralData | null>
```

**Parameters:**
- `referee` - Address of the referred user

**Returns:**

```typescript
interface ReferralData {
  referee: string;
  referrer: string;
  timestamp: number;
  totalEarned: string;
  isActive: boolean;
}
```

**Example:**

```typescript
const data = await sdk.getReferralData('EQD...');

if (data) {
  console.log('Referrer:', data.referrer);
  console.log('Total earned:', data.totalEarned);
  console.log('Registered:', new Date(data.timestamp * 1000));
}
```

### getReferrerStats()

Gets statistics for a referrer.

```typescript
async getReferrerStats(referrer: string): Promise<ReferrerStats>
```

**Parameters:**
- `referrer` - Address of the referrer

**Returns:**

```typescript
interface ReferrerStats {
  totalReferrals: number;
  totalEarnings: string;
  isVerified: boolean;
}
```

**Example:**

```typescript
const stats = await sdk.getReferrerStats('EQD...');

console.log('Total referrals:', stats.totalReferrals);
console.log('Total earnings:', stats.totalEarnings, 'nanotons');
console.log('Verified:', stats.isVerified);
```

### getTotalReferrals()

Gets the total number of referrals in the system.

```typescript
async getTotalReferrals(): Promise<number>
```

**Returns:**
- `number` - Total referral count

**Example:**

```typescript
const total = await sdk.getTotalReferrals();
console.log('Total referrals in system:', total);
```

## Type Definitions

### Subscription

```typescript
interface Subscription {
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
```

## Error Handling

All SDK methods return `PaymentResult` for write operations or throw errors for read operations.

**Example:**

```typescript
try {
  const result = await sdk.createSubscription({
    amount: '1000000000',
    interval: 86400
  });
  
  if (!result.success) {
    console.error('Transaction failed:', result.error);
  }
} catch (error) {
  console.error('SDK error:', error);
}
```

## Best Practices

1. **Always check transaction results** before assuming success
2. **Handle network errors** gracefully with retries
3. **Validate addresses** before calling SDK methods
4. **Use appropriate intervals** (minimum 1 day recommended)
5. **Monitor subscription status** regularly
6. **Test on testnet** before production use

## Wallet Integration

For Telegram Mini Apps, integrate with TON Connect:

```typescript
import { TonConnectUI } from '@tonconnect/ui';
import { TolkFlowSDK } from 'tolk-flow';

const tonConnectUI = new TonConnectUI({
  manifestUrl: 'https://your-app.com/tonconnect-manifest.json'
});

// After wallet connection
const sdk = new TolkFlowSDK({
  network: 'mainnet',
  subscriptionVaultAddress: 'EQD...',
  referralRegistryAddress: 'EQD...'
});

// Use sdk methods with connected wallet
```

## Rate Limiting

When using TONCenter API:
- Free tier: 1 request/second
- With API key: Higher limits
- Consider caching get method results

## Support

- GitHub Issues: https://github.com/your-org/tolk-flow/issues
- Documentation: https://tolk-flow.dev/docs
- Community: https://t.me/tolkflow
