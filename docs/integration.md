# Integrating Tolk-Flow with Telegram Mini Apps

This guide walks you through integrating Tolk-Flow subscriptions and referrals into your Telegram Mini App.

## Prerequisites

- Basic knowledge of Telegram Mini Apps
- Node.js and npm installed
- TON wallet for testing
- Deployed Tolk-Flow contracts (or use testnet addresses)

## Step 1: Setup Your Mini App

### Create a new Mini App project

```bash
mkdir my-miniapp
cd my-miniapp
npm init -y
npm install tolk-flow @tonconnect/ui-react @telegram-apps/sdk
```

### Configure package.json

```json
{
  "name": "my-miniapp",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "tolk-flow": "^0.1.0",
    "@tonconnect/ui-react": "^2.0.0",
    "@telegram-apps/sdk": "^1.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^5.0.0"
  }
}
```

## Step 2: Initialize TON Connect

Create `src/hooks/useTonConnect.ts`:

```typescript
import { useTonConnectUI } from '@tonconnect/ui-react';
import { TolkFlowSDK } from 'tolk-flow';
import { useMemo } from 'react';

export function useTonConnect() {
  const [tonConnectUI] = useTonConnectUI();

  const sdk = useMemo(() => {
    return new TolkFlowSDK({
      network: 'testnet', // Use 'mainnet' in production
      subscriptionVaultAddress: process.env.SUBSCRIPTION_VAULT_ADDRESS,
      referralRegistryAddress: process.env.REFERRAL_REGISTRY_ADDRESS,
    });
  }, []);

  return { tonConnectUI, sdk };
}
```

## Step 3: Create Subscription Component

Create `src/components/SubscriptionManager.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { useTonConnect } from '../hooks/useTonConnect';
import { toNano } from '@ton/core';

export function SubscriptionManager() {
  const { tonConnectUI, sdk } = useTonConnect();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSubscriptionStatus();
  }, [tonConnectUI.account]);

  async function loadSubscriptionStatus() {
    if (!tonConnectUI.account?.address) return;

    try {
      const status = await sdk.checkStatus(tonConnectUI.account.address);
      setStatus(status);
    } catch (error) {
      console.error('Failed to load subscription:', error);
    }
  }

  async function handleSubscribe() {
    if (!tonConnectUI.account?.address) {
      await tonConnectUI.openModal();
      return;
    }

    setLoading(true);
    try {
      // Get referrer from URL params
      const urlParams = new URLSearchParams(window.location.search);
      const referrer = urlParams.get('ref');

      const result = await sdk.createSubscription({
        amount: toNano('1').toString(), // 1 TON/month
        interval: 30 * 24 * 60 * 60, // 30 days
        referrer: referrer || undefined,
        referralShare: referrer ? 10 : 0, // 10% to referrer
      });

      if (result.success) {
        alert('Subscription created successfully!');
        await loadSubscriptionStatus();
      } else {
        alert('Failed to create subscription: ' + result.error);
      }
    } catch (error) {
      console.error('Subscription error:', error);
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!tonConnectUI.account?.address) return;

    setLoading(true);
    try {
      const result = await sdk.cancelSubscription(tonConnectUI.account.address);

      if (result.success) {
        alert('Subscription cancelled');
        await loadSubscriptionStatus();
      } else {
        alert('Failed to cancel: ' + result.error);
      }
    } catch (error) {
      console.error('Cancel error:', error);
    } finally {
      setLoading(false);
    }
  }

  if (!tonConnectUI.account) {
    return (
      <div className="subscription-card">
        <h2>Premium Subscription</h2>
        <p>Get access to premium features for 1 TON/month</p>
        <button onClick={() => tonConnectUI.openModal()}>
          Connect Wallet
        </button>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="subscription-card">
        <h2>Premium Subscription</h2>
        <p>1 TON per month</p>
        <button onClick={handleSubscribe} disabled={loading}>
          {loading ? 'Processing...' : 'Subscribe Now'}
        </button>
      </div>
    );
  }

  return (
    <div className="subscription-card">
      <h2>Your Subscription</h2>
      <div className="status">
        <span className={status.isActive ? 'active' : 'inactive'}>
          {status.isActive ? '✓ Active' : '✗ Inactive'}
        </span>
      </div>
      <div className="details">
        <p>Next payment: {status.nextPayment.toLocaleDateString()}</p>
        <p>Total paid: {parseFloat(status.totalPaid) / 1e9} TON</p>
      </div>
      <button onClick={handleCancel} disabled={loading}>
        Cancel Subscription
      </button>
    </div>
  );
}
```

## Step 4: Implement Referral System

Create `src/components/ReferralManager.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { useTonConnect } from '../hooks/useTonConnect';
import WebApp from '@telegram-apps/sdk';

export function ReferralManager() {
  const { tonConnectUI, sdk } = useTonConnect();
  const [stats, setStats] = useState(null);
  const [referralLink, setReferralLink] = useState('');

  useEffect(() => {
    if (tonConnectUI.account?.address) {
      loadReferralStats();
      generateReferralLink();
    }
  }, [tonConnectUI.account]);

  async function loadReferralStats() {
    try {
      const stats = await sdk.getReferrerStats(tonConnectUI.account.address);
      setStats(stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  function generateReferralLink() {
    const baseUrl = window.location.origin;
    const refCode = tonConnectUI.account.address;
    const link = `${baseUrl}?ref=${refCode}`;
    setReferralLink(link);
  }

  function handleShare() {
    const message = `Join me on this amazing app! Use my referral link: ${referralLink}`;
    
    // Use Telegram's share functionality
    if (WebApp.initData) {
      WebApp.shareURL(referralLink, message);
    } else {
      navigator.clipboard.writeText(referralLink);
      alert('Referral link copied to clipboard!');
    }
  }

  if (!tonConnectUI.account) {
    return null;
  }

  return (
    <div className="referral-card">
      <h2>🎁 Refer Friends, Earn Rewards</h2>
      
      {stats && (
        <div className="stats">
          <div className="stat-item">
            <span className="stat-value">{stats.totalReferrals}</span>
            <span className="stat-label">Total Referrals</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {parseFloat(stats.totalEarnings) / 1e9} TON
            </span>
            <span className="stat-label">Total Earned</span>
          </div>
          {stats.isVerified && (
            <div className="verified-badge">✓ Verified Referrer</div>
          )}
        </div>
      )}

      <div className="referral-link">
        <input 
          type="text" 
          value={referralLink} 
          readOnly 
          onClick={(e) => e.target.select()}
        />
        <button onClick={handleShare}>Share Link</button>
      </div>

      <p className="info">
        Earn 10% of subscription fees from users you refer!
      </p>
    </div>
  );
}
```

## Step 5: Handle Referral Attribution

Create `src/utils/referral.ts`:

```typescript
import { TolkFlowSDK } from 'tolk-flow';

export async function handleReferralAttribution(
  sdk: TolkFlowSDK,
  userAddress: string
) {
  // Check if user came from a referral link
  const urlParams = new URLSearchParams(window.location.search);
  const referrerAddress = urlParams.get('ref');

  if (!referrerAddress) return;

  // Check if user already has a referrer
  const existingReferrer = await sdk.getReferrer(userAddress);
  if (existingReferrer) return;

  // Register the referral
  try {
    const result = await sdk.registerReferral(userAddress, {
      referrer: referrerAddress,
      referralShare: 10, // 10%
    });

    if (result.success) {
      console.log('Referral registered successfully');
      
      // Store in localStorage to avoid re-registration
      localStorage.setItem('referrer', referrerAddress);
    }
  } catch (error) {
    console.error('Failed to register referral:', error);
  }
}
```

## Step 6: Build Main App Component

Create `src/App.tsx`:

```typescript
import React, { useEffect } from 'react';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { SubscriptionManager } from './components/SubscriptionManager';
import { ReferralManager } from './components/ReferralManager';
import WebApp from '@telegram-apps/sdk';
import './App.css';

const manifestUrl = 'https://your-app.com/tonconnect-manifest.json';

function App() {
  useEffect(() => {
    // Initialize Telegram Mini App
    WebApp.ready();
    WebApp.expand();
  }, []);

  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <div className="app">
        <header>
          <h1>My Premium Mini App</h1>
        </header>
        
        <main>
          <SubscriptionManager />
          <ReferralManager />
        </main>
      </div>
    </TonConnectUIProvider>
  );
}

export default App;
```

## Step 7: Environment Configuration

Create `.env`:

```env
VITE_SUBSCRIPTION_VAULT_ADDRESS=EQD...your-vault-address
VITE_REFERRAL_REGISTRY_ADDRESS=EQD...your-registry-address
VITE_NETWORK=testnet
```

## Step 8: Deploy Your Mini App

### Build the app

```bash
npm run build
```

### Deploy to hosting (e.g., Vercel, Netlify)

```bash
# Using Vercel
vercel deploy

# Or Netlify
netlify deploy --prod
```

### Register with BotFather

1. Create a bot with BotFather
2. Set the Mini App URL: `/newapp` → select your bot → provide URL
3. Test in Telegram

## Best Practices

### 1. User Experience

- Always show clear pricing information
- Provide subscription status visibility
- Allow easy cancellation
- Show payment history

### 2. Error Handling

```typescript
async function safeSubscribe() {
  try {
    const result = await sdk.createSubscription({...});
    
    if (!result.success) {
      // Show user-friendly error
      showError('Subscription failed. Please try again.');
    }
  } catch (error) {
    // Handle network errors
    showError('Network error. Please check your connection.');
  }
}
```

### 3. Testing

- Test on TON testnet first
- Verify all user flows
- Test referral tracking
- Check payment processing

### 4. Security

- Validate all user inputs
- Verify contract addresses
- Use HTTPS for Mini App
- Don't store private keys client-side

## Common Issues

### Issue: Wallet not connecting

**Solution:** Ensure TON Connect manifest is accessible and properly configured.

### Issue: Subscription not appearing

**Solution:** Check contract address configuration and network selection.

### Issue: Referral not tracking

**Solution:** Verify URL parameters are preserved and register_referral is called.

## Next Steps

- Implement payment reminders
- Add subscription tiers
- Create admin dashboard
- Monitor analytics
- Set up notification system

## Resources

- [Telegram Mini Apps Docs](https://core.telegram.org/bots/webapps)
- [TON Connect SDK](https://github.com/ton-connect)
- [Tolk-Flow Examples](https://github.com/your-org/tolk-flow/tree/main/examples)
