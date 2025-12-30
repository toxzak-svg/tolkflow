# Tolk-Flow Example Mini App

This is a complete example of a Telegram Mini App using Tolk-Flow for subscriptions and referrals.

## Features

- 💎 Premium subscription management (1 TON/month)
- 🎁 Referral system with 10% commission
- 🔗 TON Connect wallet integration
- 📱 Native Telegram Mini App experience
- 🎨 Telegram theme support

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your contract addresses:

```env
VITE_SUBSCRIPTION_VAULT_ADDRESS=EQD...
VITE_REFERRAL_REGISTRY_ADDRESS=EQD...
VITE_NETWORK=testnet
```

### 3. Run development server

```bash
npm run dev
```

### 4. Test in Telegram

1. Use ngrok or similar to expose your local server:
   ```bash
   ngrok http 3000
   ```

2. Create a bot with [@BotFather](https://t.me/BotFather)

3. Set the Mini App URL with BotFather:
   ```
   /newapp
   Select your bot
   Provide your ngrok URL
   ```

4. Open the Mini App in Telegram to test

## Project Structure

```
miniapp/
├── src/
│   ├── components/
│   │   ├── SubscriptionManager.tsx  # Subscription UI
│   │   └── ReferralManager.tsx      # Referral UI
│   ├── hooks/
│   │   └── useTonConnect.ts         # TON Connect hook
│   ├── App.tsx                       # Main app component
│   ├── main.tsx                      # Entry point
│   └── index.css                     # Styles
├── index.html
├── vite.config.ts
└── package.json
```

## Key Features Explained

### Subscription Management

- Users can subscribe for 1 TON/month
- Automatic payment processing
- View subscription status and history
- Easy cancellation

### Referral System

- Each user gets a unique referral link
- 10% commission on referral subscriptions
- Real-time earnings tracking
- Easy sharing via Telegram

### Wallet Integration

- TON Connect for seamless wallet connection
- Support for all major TON wallets
- Secure transaction signing

## Building for Production

```bash
npm run build
```

Deploy the `dist` folder to your hosting provider (Vercel, Netlify, etc.)

## Environment Variables

- `VITE_SUBSCRIPTION_VAULT_ADDRESS` - Deployed SubscriptionVault contract
- `VITE_REFERRAL_REGISTRY_ADDRESS` - Deployed ReferralRegistry contract
- `VITE_NETWORK` - TON network (mainnet or testnet)

## TON Connect Manifest

Create a `tonconnect-manifest.json` file and host it:

```json
{
  "url": "https://your-app.com",
  "name": "Tolk-Flow Demo",
  "iconUrl": "https://your-app.com/icon.png"
}
```

## Customization

### Change Subscription Price

Edit `SubscriptionManager.tsx`:

```typescript
amount: toNano('1').toString(), // Change '1' to your price
```

### Change Subscription Interval

```typescript
interval: 30 * 24 * 60 * 60, // 30 days in seconds
```

### Change Referral Commission

```typescript
referralShare: 10, // 10%
```

## Testing Checklist

- [ ] Connect wallet
- [ ] Create subscription
- [ ] View subscription status
- [ ] Process payment (when due)
- [ ] Cancel subscription
- [ ] Share referral link
- [ ] Test referral attribution
- [ ] Verify earnings tracking

## Troubleshooting

### Wallet not connecting

- Check TON Connect manifest URL is accessible
- Verify SSL certificate (HTTPS required)
- Try different wallet apps

### Subscription not creating

- Ensure sufficient TON balance
- Check contract addresses are correct
- Verify network selection (testnet vs mainnet)

### Referral not tracking

- Verify URL parameters are preserved
- Check browser console for errors
- Ensure contract is deployed correctly

## Support

- [Tolk-Flow Documentation](../../docs/)
- [GitHub Issues](https://github.com/your-org/tolk-flow/issues)
- [Telegram Community](https://t.me/tolkflow)
