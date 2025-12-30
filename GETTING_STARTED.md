# Getting Started with Tolk-Flow

This guide will help you get up and running with Tolk-Flow in minutes.

## Quick Start (5 minutes)

### 1. Install the SDK

```bash
npm install tolk-flow
```

### 2. Initialize the SDK

```javascript
import { TolkFlowSDK } from 'tolk-flow';

const sdk = new TolkFlowSDK({
  network: 'testnet',
  subscriptionVaultAddress: 'EQD...', // Get from deployment
  referralRegistryAddress: 'EQD...',  // Get from deployment
});
```

### 3. Create a Subscription

```javascript
import { toNano } from '@ton/core';

const result = await sdk.createSubscription({
  amount: toNano('1').toString(), // 1 TON
  interval: 30 * 24 * 60 * 60,    // 30 days
});

if (result.success) {
  console.log('Subscription created!', result.txHash);
}
```

### 4. Check Status

```javascript
const status = await sdk.checkStatus(userAddress);
console.log('Active:', status.isActive);
console.log('Next payment:', status.nextPayment);
```

That's it! You now have recurring subscriptions working.

## For Telegram Mini Apps

### 1. Setup Your Project

```bash
npm create vite@latest my-miniapp -- --template react-ts
cd my-miniapp
npm install tolk-flow @tonconnect/ui-react @telegram-apps/sdk
```

### 2. Add TON Connect

```jsx
import { TonConnectUIProvider } from '@tonconnect/ui-react';

function App() {
  return (
    <TonConnectUIProvider manifestUrl="https://your-app.com/manifest.json">
      {/* Your app */}
    </TonConnectUIProvider>
  );
}
```

### 3. Use the Hook

```jsx
import { useTonConnectUI } from '@tonconnect/ui-react';
import { TolkFlowSDK } from 'tolk-flow';

function SubscriptionButton() {
  const [tonConnectUI] = useTonConnectUI();
  const sdk = new TolkFlowSDK({ /* config */ });

  async function subscribe() {
    if (!tonConnectUI.account) {
      await tonConnectUI.openModal();
      return;
    }

    const result = await sdk.createSubscription({
      amount: '1000000000', // 1 TON
      interval: 2592000,    // 30 days
    });

    alert(result.success ? 'Success!' : 'Failed');
  }

  return <button onClick={subscribe}>Subscribe</button>;
}
```

## Complete Examples

### Example 1: Basic Subscription

```javascript
import { TolkFlowSDK } from 'tolk-flow';
import { toNano } from '@ton/core';

const sdk = new TolkFlowSDK({
  network: 'testnet',
  subscriptionVaultAddress: process.env.VAULT_ADDRESS,
  referralRegistryAddress: process.env.REGISTRY_ADDRESS,
});

// Create monthly subscription
async function createMonthlySubscription(userAddress) {
  const result = await sdk.createSubscription({
    amount: toNano('5').toString(),    // 5 TON
    interval: 30 * 24 * 60 * 60,       // 30 days
    recipient: userAddress,
  });

  return result;
}

// Check if payment is due
async function checkPayment(userAddress) {
  const isDue = await sdk.isPaymentDue(userAddress);
  
  if (isDue) {
    console.log('Payment is due!');
    await sdk.processPayment(userAddress);
  }
}
```

### Example 2: Subscription with Referral

```javascript
// Register referral relationship
async function handleReferral(refereeAddress, referrerAddress) {
  const result = await sdk.registerReferral(refereeAddress, {
    referrer: referrerAddress,
    referralShare: 10, // 10% commission
  });

  if (result.success) {
    console.log('Referral registered!');
  }
}

// Create subscription with referral
async function subscribeWithReferral(userAddress, referrerAddress) {
  const result = await sdk.createSubscription({
    amount: toNano('1').toString(),
    interval: 30 * 24 * 60 * 60,
    referrer: referrerAddress,
    referralShare: 10, // 10% to referrer
  });

  return result;
}

// Check referrer earnings
async function checkEarnings(referrerAddress) {
  const stats = await sdk.getReferrerStats(referrerAddress);
  
  console.log('Total referrals:', stats.totalReferrals);
  console.log('Total earned:', stats.totalEarnings / 1e9, 'TON');
  console.log('Verified:', stats.isVerified);
}
```

### Example 3: Full Mini App Integration

```jsx
import React, { useState, useEffect } from 'react';
import { TolkFlowSDK } from 'tolk-flow';
import { useTonConnectUI } from '@tonconnect/ui-react';

function SubscriptionApp() {
  const [tonConnectUI] = useTonConnectUI();
  const [status, setStatus] = useState(null);
  const [sdk] = useState(() => new TolkFlowSDK({
    network: 'testnet',
    subscriptionVaultAddress: import.meta.env.VITE_VAULT_ADDRESS,
    referralRegistryAddress: import.meta.env.VITE_REGISTRY_ADDRESS,
  }));

  useEffect(() => {
    if (tonConnectUI.account?.address) {
      loadStatus();
    }
  }, [tonConnectUI.account]);

  async function loadStatus() {
    const status = await sdk.checkStatus(tonConnectUI.account.address);
    setStatus(status);
  }

  async function subscribe() {
    // Get referrer from URL
    const params = new URLSearchParams(window.location.search);
    const referrer = params.get('ref');

    const result = await sdk.createSubscription({
      amount: '1000000000',
      interval: 2592000,
      referrer: referrer || undefined,
      referralShare: referrer ? 10 : 0,
    });

    if (result.success) {
      alert('Subscribed!');
      loadStatus();
    }
  }

  if (!tonConnectUI.account) {
    return <button onClick={() => tonConnectUI.openModal()}>Connect Wallet</button>;
  }

  if (!status || !status.isActive) {
    return <button onClick={subscribe}>Subscribe for 1 TON/month</button>;
  }

  return (
    <div>
      <h2>Active Subscription</h2>
      <p>Next payment: {status.nextPayment.toLocaleDateString()}</p>
      <p>Total paid: {parseFloat(status.totalPaid) / 1e9} TON</p>
    </div>
  );
}
```

## Testing

### Unit Testing

```javascript
import { TolkFlowSDK } from 'tolk-flow';

describe('TolkFlow SDK', () => {
  let sdk;

  beforeEach(() => {
    sdk = new TolkFlowSDK({
      network: 'testnet',
      subscriptionVaultAddress: 'EQD...',
      referralRegistryAddress: 'EQD...',
    });
  });

  test('creates subscription', async () => {
    const result = await sdk.createSubscription({
      amount: '1000000000',
      interval: 86400,
    });

    expect(result.success).toBeDefined();
  });
});
```

### E2E Testing on Testnet

```javascript
async function testFullFlow() {
  const sdk = new TolkFlowSDK({
    network: 'testnet',
    subscriptionVaultAddress: TESTNET_VAULT_ADDRESS,
    referralRegistryAddress: TESTNET_REGISTRY_ADDRESS,
  });

  // 1. Create subscription
  console.log('Creating subscription...');
  const createResult = await sdk.createSubscription({
    amount: '1000000000',
    interval: 86400, // 1 day for testing
  });
  console.log('Created:', createResult.success);

  // 2. Check status
  console.log('Checking status...');
  const status = await sdk.checkStatus(TEST_ADDRESS);
  console.log('Status:', status);

  // 3. Wait for payment to be due
  // (In real testing, wait or use time-travel)

  // 4. Process payment
  console.log('Processing payment...');
  const payResult = await sdk.processPayment(TEST_ADDRESS);
  console.log('Processed:', payResult.success);

  // 5. Cancel
  console.log('Cancelling...');
  const cancelResult = await sdk.cancelSubscription(TEST_ADDRESS);
  console.log('Cancelled:', cancelResult.success);
}
```

## Common Use Cases

### Use Case 1: SaaS Subscription

```javascript
// Monthly SaaS subscription
const PLANS = {
  basic: { amount: toNano('5'), interval: 2592000 },
  pro: { amount: toNano('10'), interval: 2592000 },
  enterprise: { amount: toNano('50'), interval: 2592000 },
};

async function subscribeToPlan(planName) {
  const plan = PLANS[planName];
  return await sdk.createSubscription(plan);
}
```

### Use Case 2: Content Subscription

```javascript
// Weekly content subscription
async function subscribeToContent(contentId) {
  return await sdk.createSubscription({
    amount: toNano('0.5').toString(),  // 0.5 TON/week
    interval: 7 * 24 * 60 * 60,        // 7 days
  });
}

// Check access
async function hasAccess(userAddress) {
  const status = await sdk.checkStatus(userAddress);
  return status.isActive && !status.isPaymentDue;
}
```

### Use Case 3: Gaming Pass

```javascript
// Season pass (90 days)
async function buySeasonPass() {
  return await sdk.createSubscription({
    amount: toNano('3').toString(),
    interval: 90 * 24 * 60 * 60,  // 90 days
  });
}
```

## Environment Setup

### Development (.env)

```env
VITE_NETWORK=testnet
VITE_SUBSCRIPTION_VAULT_ADDRESS=EQD...testnet...
VITE_REFERRAL_REGISTRY_ADDRESS=EQD...testnet...
```

### Production (.env.production)

```env
VITE_NETWORK=mainnet
VITE_SUBSCRIPTION_VAULT_ADDRESS=EQD...mainnet...
VITE_REFERRAL_REGISTRY_ADDRESS=EQD...mainnet...
```

## Troubleshooting

### "Contract not found"
- Verify contract addresses are correct
- Ensure you're on the right network (testnet/mainnet)

### "Insufficient balance"
- Check user has enough TON for subscription + gas
- Minimum: subscription amount + 0.1 TON for gas

### "Transaction failed"
- Check wallet is connected
- Verify transaction was signed
- Check network connection

## Next Steps

1. ✅ **Run the example** - Try the example Mini App
2. 📖 **Read the docs** - Check out the full documentation
3. 🧪 **Test on testnet** - Deploy and test your integration
4. 🚀 **Go to production** - Deploy to mainnet
5. 💬 **Join community** - Get support and share feedback

## Resources

- [Full Documentation](./docs/)
- [API Reference](./docs/sdk.md)
- [Example Apps](./examples/)
- [Contract Details](./docs/contracts.md)
- [GitHub Repository](https://github.com/your-org/tolk-flow)

## Need Help?

- 📚 Check the [documentation](./docs/)
- 💬 Join our [Telegram](https://t.me/tolkflow)
- 🐛 Report [issues](https://github.com/your-org/tolk-flow/issues)
- 💡 Share [feedback](https://github.com/your-org/tolk-flow/discussions)

Happy building! 🚀
