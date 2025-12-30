# Tolk-Flow: Recurring Revenue & Viral Attribution Protocol

A production-ready smart contract + SDK package for on-chain subscriptions and trustless referral payouts on TON blockchain, written in Tolk for Telegram Mini Apps.

## 🌟 Features

- 🔄 **Recurring Subscriptions**: Pull-style or scheduled payments with active/inactive status
- 🤝 **On-Chain Referrals**: Trustless referral registry with atomic payment splits
- ⚡ **Tolk-Powered**: Reduced gas costs and improved type safety vs FunC
- 📱 **Mini App Ready**: TypeScript SDK designed for Telegram Mini Apps
- 🔒 **Production-Oriented**: Auditable, well-documented, reusable contracts
- 💰 **Atomic Splits**: Automatic payment distribution to referrers
- 🛡️ **Soft Failures**: Graceful handling of insufficient balance

## 🚀 Quick Start

```bash
npm install tolk-flow
```

```typescript
import { TolkFlowSDK } from 'tolk-flow';
import { toNano } from '@ton/core';

const sdk = new TolkFlowSDK({
  network: 'testnet',
  subscriptionVaultAddress: 'EQD...',
  referralRegistryAddress: 'EQD...'
});

// Create a subscription
const result = await sdk.createSubscription({
  amount: toNano('1').toString(), // 1 TON
  interval: 30 * 24 * 60 * 60,    // 30 days
  referrer: 'EQD...',             // Optional
  referralShare: 10               // 10% commission
});

// Check subscription status
const status = await sdk.checkStatus(userAddress);
console.log('Active:', status.isActive);
console.log('Next payment:', status.nextPayment);

// Get referral stats
const stats = await sdk.getReferrerStats(referrerAddress);
console.log('Total referrals:', stats.totalReferrals);
console.log('Earnings:', stats.totalEarnings);
```

## 📚 Documentation

### Getting Started
- **[Getting Started Guide](./GETTING_STARTED.md)** - Quick start in 5 minutes
- **[Architecture Overview](./ARCHITECTURE.md)** - System design and flow diagrams
- **[Build Summary](./BUILD_SUMMARY.md)** - Complete implementation details

### Technical Documentation
- **[Contract Documentation](./docs/contracts.md)** - Smart contract specifications
- **[SDK API Reference](./docs/sdk.md)** - Complete API documentation
- **[Integration Guide](./docs/integration.md)** - Telegram Mini App integration

### Project Information
- **[Roadmap](./ROADMAP.md)** - Development roadmap and milestones
- **[Changelog](./CHANGELOG.md)** - Version history
- **[Contributing](./CONTRIBUTING.md)** - Contribution guidelines
- **[Security](./SECURITY.md)** - Security policy

## 🏗️ Project Structure

```
tolk-flow/
├── contracts/                      # Smart contracts (Tolk)
│   ├── SubscriptionVault.tolk     # Subscription management
│   └── ReferralRegistry.tolk      # Referral tracking
├── src/                           # TypeScript SDK
│   ├── index.ts                   # Main exports
│   ├── client.ts                  # SDK client implementation
│   └── types.ts                   # Type definitions
├── docs/                          # Documentation
│   ├── contracts.md               # Contract documentation
│   ├── sdk.md                     # SDK API reference
│   └── integration.md             # Integration guide
├── examples/                      # Example applications
│   └── miniapp/                   # Telegram Mini App example
│       ├── src/
│       │   ├── components/        # React components
│       │   ├── hooks/             # Custom hooks
│       │   └── App.tsx            # Main app
│       └── package.json
├── tests/                         # Test suites
│   └── sdk.test.ts
└── [Documentation files]
```

## 💡 Use Cases

### SaaS & Content Subscriptions
- Monthly/yearly premium memberships
- Content creator subscriptions
- Software license renewals

### Gaming
- Season passes
- Premium features access
- In-game subscriptions

### Community & Social
- Private community access
- Exclusive content channels
- VIP memberships

### B2B Services
- API access subscriptions
- Service level agreements
- Enterprise licenses

## 🎯 Why Tolk-Flow?

| Feature | Tolk-Flow | Traditional Solutions |
|---------|-----------|----------------------|
| **On-chain** | ✅ Fully decentralized | ❌ Centralized databases |
| **Verifiable** | ✅ Transparent attribution | ❌ Private tracking |
| **Gas Efficient** | ✅ Tolk optimization | ⚠️ Higher FunC costs |
| **Mini App Ready** | ✅ Built for Telegram | ⚠️ Requires adaptation |
| **Atomic Splits** | ✅ Trustless distribution | ❌ Manual payouts |
| **Soft Failures** | ✅ Graceful inactive state | ❌ Hard reverts |

## 🛠️ Example Mini App

Check out our complete Telegram Mini App example in [`examples/miniapp/`](./examples/miniapp/)

**Features**:
- 💎 Subscription management UI
- 🎁 Referral system with earnings tracking
- 🔗 TON Connect wallet integration
- 📱 Native Telegram experience
- 🎨 Automatic theme support

[View Example](./examples/miniapp/)

## 🔐 Security

- **Input Validation**: All parameters validated before processing
- **Access Control**: Protected sensitive operations
- **Soft Failures**: No stuck states from insufficient balance
- **Atomic Operations**: Payment splits in single transaction
- **Type Safety**: Full TypeScript coverage

See [SECURITY.md](./SECURITY.md) for our security policy.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### Ways to Contribute
- 🐛 Report bugs
- 💡 Suggest features
- 📖 Improve documentation
- 🧪 Write tests
- 💻 Submit pull requests

## 📊 Status

**Current Version**: 0.1.0  
**Status**: Production-ready for testnet  
**Next Milestone**: Security audit (Q1 2026)

See [ROADMAP.md](./ROADMAP.md) for detailed development plans.

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details

## 🔗 Links

- **Documentation**: [docs/](./docs/)
- **Examples**: [examples/](./examples/)
- **GitHub**: https://github.com/your-org/tolk-flow
- **npm**: https://npmjs.com/package/tolk-flow (coming soon)

## 💬 Community & Support

- **Telegram**: https://t.me/tolkflow (coming soon)
- **Discord**: https://discord.gg/tolkflow (coming soon)
- **GitHub Issues**: https://github.com/your-org/tolk-flow/issues
- **Discussions**: https://github.com/your-org/tolk-flow/discussions

## 🙏 Acknowledgments

Built for the TON ecosystem and Telegram Mini Apps community.

Special thanks to:
- TON Foundation for blockchain infrastructure
- Tolk language developers for improved smart contract development
- Telegram for the Mini Apps platform

---

**Ready to build?** Start with our [Getting Started Guide](./GETTING_STARTED.md)!
