# Tolk-Flow Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Telegram Mini App                           │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    User Interface                         │  │
│  │  ┌──────────────────┐    ┌──────────────────┐           │  │
│  │  │  Subscription    │    │   Referral       │           │  │
│  │  │   Manager        │    │   Manager        │           │  │
│  │  └──────────────────┘    └──────────────────┘           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                            ↓                                     │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              Tolk-Flow TypeScript SDK                     │  │
│  │  • createSubscription()  • getReferrer()                  │  │
│  │  • checkStatus()         • getReferralData()             │  │
│  │  • processPayment()      • getReferrerStats()            │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│                      TON Connect                                │
│                   (Wallet Integration)                          │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│                      TON Blockchain                             │
│  ┌──────────────────────┐    ┌──────────────────────┐          │
│  │ SubscriptionVault    │◄───┤ ReferralRegistry     │          │
│  │   (Tolk Contract)    │    │  (Tolk Contract)     │          │
│  │                      │    │                      │          │
│  │ • Subscriptions      │    │ • Referral Data      │          │
│  │ • Payment Processing │    │ • Referrer Stats     │          │
│  │ • Status Management  │    │ • Earnings Tracking  │          │
│  └──────────────────────┘    └──────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## Subscription Flow

```
User                Mini App            SDK              Blockchain
 │                     │                 │                    │
 │  1. Click Subscribe │                 │                    │
 ├────────────────────►│                 │                    │
 │                     │  2. Connect Wallet                   │
 │                     ├────────────────►│                    │
 │◄────────────────────┤                 │                    │
 │  3. Wallet Connected│                 │                    │
 │                     │  4. Create Subscription              │
 │                     ├────────────────►│                    │
 │                     │                 │  5. Send TX        │
 │                     │                 ├───────────────────►│
 │                     │                 │                    │
 │                     │                 │  6. TX Confirmed   │
 │                     │                 ◄────────────────────┤
 │                     │  7. Success     │                    │
 │◄────────────────────┤                 │                    │
 │  8. Show Confirmation                 │                    │
 │                     │                 │                    │
```

## Payment Processing Flow

```
Trigger              SDK           SubscriptionVault    ReferralRegistry
  │                   │                    │                    │
  │  1. Check Payment Due                  │                    │
  ├──────────────────►│                    │                    │
  │                   │  2. Get Status     │                    │
  │                   ├───────────────────►│                    │
  │                   │  3. Payment Due    │                    │
  │                   ◄────────────────────┤                    │
  │                   │  4. Process Payment│                    │
  │                   ├───────────────────►│                    │
  │                   │                    │  5. Get Referrer   │
  │                   │                    ├───────────────────►│
  │                   │                    │  6. Referrer Addr  │
  │                   │                    ◄────────────────────┤
  │                   │  7. Split Payment  │                    │
  │                   │     ├─────────────►│ Treasury           │
  │                   │     └─────────────►│ Referrer           │
  │                   │                    │  8. Record Earning │
  │                   │                    ├───────────────────►│
  │                   │  9. Success        │                    │
  │◄──────────────────┤                    │                    │
```

## Referral Flow

```
Referrer            Referee           SDK          ReferralRegistry
   │                  │                │                  │
   │  1. Share Link   │                │                  │
   ├─────────────────►│                │                  │
   │                  │  2. Open Link  │                  │
   │                  ├───────────────►│                  │
   │                  │                │  3. Register     │
   │                  │                ├─────────────────►│
   │                  │                │  4. Confirmed    │
   │                  │                ◄──────────────────┤
   │                  │  5. Subscribe  │                  │
   │                  ├───────────────►│                  │
   │                  │                │  6. Create Sub   │
   │                  │                │  (with referrer) │
   │                  │                │                  │
   │  7. Earn Commission (on each payment)                │
   │◄──────────────────────────────────────────────────────┤
```

## Data Models

### Subscription (SubscriptionVault)
```
Subscription {
    id: Int
    subscriber: Address
    amount: Int              // nanotons
    interval: Int            // seconds
    lastPayment: Int         // timestamp
    nextPayment: Int         // timestamp
    isActive: Bool
    totalPaid: Int
    referrer: Address?       // optional
    referralShare: Int       // 0-50%
}
```

### Referral Data (ReferralRegistry)
```
ReferralData {
    referee: Address
    referrer: Address
    timestamp: Int
    totalEarned: Int
    isActive: Bool
}

ReferrerStats {
    totalReferrals: Int
    totalEarnings: Int
    isVerified: Bool
}
```

## Message Flow Diagram

### Create Subscription
```
┌──────────┐                 ┌──────────────────┐
│  Sender  │────────────────►│ SubscriptionVault│
└──────────┘                 └──────────────────┘
                                      │
   Message Body:                      │
   ┌─────────────────────┐            │
   │ op: 0x1             │            │
   │ query_id: uint64    │            ▼
   │ subscriber: Address │     ┌──────────────┐
   │ amount: Coins       │     │ Store        │
   │ interval: uint32    │     │ Subscription │
   │ hasReferrer: Bool   │     └──────────────┘
   │ [referrer]          │            │
   │ [referralShare]     │            │
   └─────────────────────┘            ▼
                              ┌──────────────┐
                              │ Send Reply   │
                              └──────────────┘
```

### Register Referral
```
┌──────────┐                 ┌──────────────────┐
│  Sender  │────────────────►│ ReferralRegistry │
└──────────┘                 └──────────────────┘
                                      │
   Message Body:                      │
   ┌─────────────────────┐            │
   │ op: 0x10            │            ▼
   │ query_id: uint64    │     ┌──────────────┐
   │ referee: Address    │     │ Validate     │
   │ referrer: Address   │     │ (not self)   │
   └─────────────────────┘     └──────────────┘
                                      │
                                      ▼
                              ┌──────────────┐
                              │ Store        │
                              │ Referral     │
                              └──────────────┘
                                      │
                                      ▼
                              ┌──────────────┐
                              │ Update       │
                              │ Stats        │
                              └──────────────┘
```

## Security Layers

```
┌───────────────────────────────────────────────────┐
│          Application Layer Security               │
│  • Input validation                               │
│  • Address verification                           │
│  • Error handling                                 │
└───────────────────────────────────────────────────┘
                    ↓
┌───────────────────────────────────────────────────┐
│            SDK Layer Security                     │
│  • Type safety (TypeScript)                       │
│  • Transaction validation                         │
│  • Network verification                           │
└───────────────────────────────────────────────────┘
                    ↓
┌───────────────────────────────────────────────────┐
│        Smart Contract Security                    │
│  • Access control                                 │
│  • Input bounds checking                          │
│  • Soft failure handling                          │
│  • Atomic operations                              │
└───────────────────────────────────────────────────┘
                    ↓
┌───────────────────────────────────────────────────┐
│         Blockchain Security                       │
│  • TON consensus                                  │
│  • Cryptographic signatures                       │
│  • Immutable state                                │
└───────────────────────────────────────────────────┘
```

## Deployment Architecture

```
Development          Testing              Production
     │                  │                     │
     ▼                  ▼                     ▼
┌─────────┐       ┌──────────┐        ┌──────────┐
│ Local   │       │ Testnet  │        │ Mainnet  │
│ Testing │───────│ Deploy   │────────│ Deploy   │
└─────────┘       └──────────┘        └──────────┘
     │                  │                     │
     │                  │                     │
     ▼                  ▼                     ▼
┌─────────┐       ┌──────────┐        ┌──────────┐
│ Unit    │       │ E2E      │        │ Monitor  │
│ Tests   │       │ Tests    │        │ & Alerts │
└─────────┘       └──────────┘        └──────────┘
```

## Technology Stack

```
┌────────────────────────────────────────────┐
│           Frontend Layer                   │
│  React, TypeScript, Vite                   │
│  @telegram-apps/sdk                        │
│  @tonconnect/ui-react                      │
└────────────────────────────────────────────┘
                    ↓
┌────────────────────────────────────────────┐
│            SDK Layer                       │
│  TypeScript, @ton/core, @ton/ton          │
└────────────────────────────────────────────┘
                    ↓
┌────────────────────────────────────────────┐
│         Smart Contract Layer               │
│  Tolk Language                             │
│  TON Blockchain                            │
└────────────────────────────────────────────┘
```
