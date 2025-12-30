# Tolk-Flow Smart Contracts Documentation

## Overview

Tolk-Flow consists of two main smart contracts written in Tolk for the TON blockchain:

1. **SubscriptionVault** - Manages recurring subscription payments
2. **ReferralRegistry** - Tracks referral relationships and earnings

## SubscriptionVault Contract

### Purpose

The SubscriptionVault contract enables recurring subscription payments with the following features:

- Pull-style or scheduled payment processing
- Active/inactive status management (soft failures instead of hard rejections)
- Automatic payment splitting with referrers
- Flexible payment intervals

### Storage Structure

```tolk
struct Subscription {
    id: Int;
    subscriber: Address;
    amount: Int;           // Amount in nanotons
    interval: Int;         // Interval in seconds
    lastPayment: Int;      // Unix timestamp
    nextPayment: Int;      // Unix timestamp
    isActive: Bool;
    totalPaid: Int;
    referrer: Address?;    // Optional referrer
    referralShare: Int;    // Percentage (0-100)
}
```

### Operations

#### Create Subscription (op: 0x1)

Creates a new subscription for a user.

**Message Body:**
```
op: uint32 = 0x1
query_id: uint64
subscriber: Address
amount: Coins
interval: uint32
hasReferrer: Bool
[referrer: Address]      // if hasReferrer
[referralShare: uint8]   // if hasReferrer
```

**Parameters:**
- `subscriber`: Address of the subscribing user
- `amount`: Subscription amount in nanotons
- `interval`: Payment interval in seconds
- `referrer` (optional): Address of referrer for revenue sharing
- `referralShare` (optional): Percentage to share with referrer (0-50)

**Gas Cost:** ~0.05 TON

#### Process Payment (op: 0x2)

Processes a due subscription payment. Can be called by anyone (pull-based).

**Message Body:**
```
op: uint32 = 0x2
query_id: uint64
subscriber: Address
```

**Behavior:**
- Checks if payment is due (current time >= nextPayment)
- Verifies subscriber has sufficient balance
- If insufficient, marks subscription as inactive (no hard failure)
- Splits payment between treasury and referrer (if applicable)
- Updates subscription timestamps and total paid

**Gas Cost:** ~0.08 TON

#### Cancel Subscription (op: 0x3)

Cancels an active subscription. Can be called by subscriber or contract owner.

**Message Body:**
```
op: uint32 = 0x3
query_id: uint64
subscriber: Address
```

**Gas Cost:** ~0.04 TON

### Get Methods

#### get_subscription_info

Returns subscription details for a user.

**Parameters:**
- `subscriber: Address`

**Returns:**
```
(amount: Int, interval: Int, nextPayment: Int, isActive: Bool, totalPaid: Int)
```

#### get_is_payment_due

Checks if a subscription payment is due.

**Parameters:**
- `subscriber: Address`

**Returns:**
- `Bool` - true if payment is due and subscription is active

### Key Features

#### Soft Failure on Insufficient Balance

Instead of reverting when a user lacks funds, the contract marks the subscription as inactive. This prevents stuck subscriptions and allows graceful reactivation when funds are available.

#### Atomic Referral Splits

When a referrer is registered, each payment is automatically split:
- Referrer receives their share directly
- Treasury receives the remainder
- Both transfers happen atomically in one transaction

#### Gas Optimization

Written in Tolk for improved gas efficiency compared to FunC:
- Reduced opcode count for common operations
- Better type safety reduces runtime checks
- Optimized cell serialization

## ReferralRegistry Contract

### Purpose

The ReferralRegistry provides trustless, on-chain tracking of referral relationships with verifiable earnings.

### Storage Structure

```tolk
struct ReferralData {
    referee: Address;
    referrer: Address;
    timestamp: Int;
    totalEarned: Int;
    isActive: Bool;
}

struct ReferrerStats {
    totalReferrals: Int;
    totalEarnings: Int;
    isVerified: Bool;
}
```

### Operations

#### Register Referral (op: 0x10)

Establishes a referral relationship between two addresses.

**Message Body:**
```
op: uint32 = 0x10
query_id: uint64
referee: Address
referrer: Address
```

**Rules:**
- User cannot refer themselves
- Each user can only have one active referrer
- Inactive referrals can be replaced

**Gas Cost:** ~0.05 TON

#### Record Payment (op: 0x11)

Records a payment made to a referrer. Called by the SubscriptionVault contract.

**Message Body:**
```
op: uint32 = 0x11
query_id: uint64
referee: Address
amount: Coins
```

**Returns:**
```
op: uint32 = 0x11
query_id: uint64
hasReferrer: Bool
[referrer: Address]  // if hasReferrer
```

**Gas Cost:** ~0.04 TON

#### Verify Referrer (op: 0x12)

Marks a referrer as verified. Owner-only operation.

**Message Body:**
```
op: uint32 = 0x12
query_id: uint64
referrer: Address
```

**Gas Cost:** ~0.03 TON

### Get Methods

#### get_referrer

Returns the referrer for a given user.

**Parameters:**
- `referee: Address`

**Returns:**
- `Address?` - referrer address or null

#### get_referral_data

Returns complete referral data for a user.

**Parameters:**
- `referee: Address`

**Returns:**
```
(referrer: Address?, timestamp: Int, totalEarned: Int, isActive: Bool)
```

#### get_referrer_stats

Returns statistics for a referrer.

**Parameters:**
- `referrer: Address`

**Returns:**
```
(totalReferrals: Int, totalEarnings: Int, isVerified: Bool)
```

#### get_total_referrals

Returns total number of referrals in the system.

**Returns:**
- `Int` - total referral count

## Deployment

### Prerequisites

1. Tolk compiler installed
2. TON wallet with sufficient balance
3. TON CLI or deployment script

### Compilation

```bash
tolk contracts/SubscriptionVault.tolk
tolk contracts/ReferralRegistry.tolk
```

### Deployment Steps

1. **Deploy ReferralRegistry**
```bash
# Initialize with owner address
ton-cli deploy ReferralRegistry.tolk --init owner:YOUR_ADDRESS
```

2. **Deploy SubscriptionVault**
```bash
# Initialize with owner and treasury addresses
ton-cli deploy SubscriptionVault.tolk \
  --init owner:YOUR_ADDRESS treasury:TREASURY_ADDRESS
```

3. **Save contract addresses** for SDK configuration

### Testing on Testnet

Use TON testnet for initial testing:
- Testnet endpoint: `https://testnet.toncenter.com/api/v2/jsonRPC`
- Get testnet TON from faucet
- Deploy contracts to testnet first
- Test all operations before mainnet deployment

## Security Considerations

### Access Control

- Only subscriber or owner can cancel subscriptions
- Only owner can verify referrers
- Payment processing is permissionless (pull-based)

### Economic Security

- Minimum storage fee (0.05 TON) prevents spam subscriptions
- Maximum referral share capped at 50%
- Insufficient balance triggers soft failure, not contract revert

### Best Practices

1. **Always verify contract addresses** before integration
2. **Test on testnet** before mainnet deployment
3. **Monitor subscription activity** for unusual patterns
4. **Set reasonable intervals** (minimum 1 day recommended)
5. **Implement client-side validation** before sending transactions

## Gas Costs Summary

| Operation | Approximate Cost |
|-----------|-----------------|
| Create Subscription | ~0.05 TON |
| Process Payment | ~0.08 TON |
| Cancel Subscription | ~0.04 TON |
| Register Referral | ~0.05 TON |
| Record Payment | ~0.04 TON |
| Get Methods | Free (off-chain) |

## Upgrading

Contracts are immutable once deployed. For upgrades:

1. Deploy new contract version
2. Migrate active subscriptions (if possible)
3. Update SDK configuration
4. Communicate changes to users

Consider implementing upgrade patterns in future versions for critical fixes.
