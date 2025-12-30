# Changelog

All notable changes to Tolk-Flow will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Multi-tier subscription support
- Webhook notifications for payment events
- Admin dashboard
- Enhanced analytics

## [0.1.0] - 2025-12-30

### Added
- Initial release
- SubscriptionVault smart contract in Tolk
  - Pull-style recurring payments
  - Active/inactive status management
  - Soft failure on insufficient balance
  - Atomic referral payment splits
- ReferralRegistry smart contract in Tolk
  - On-chain referral tracking
  - Referrer statistics and verification
  - Trustless earnings attribution
- TypeScript SDK
  - Full contract interaction API
  - TON Connect integration
  - Type-safe interfaces
- Documentation
  - Contract documentation
  - SDK API reference
  - Integration guide for Telegram Mini Apps
  - Deployment instructions
- Example Telegram Mini App
  - Subscription management UI
  - Referral system UI
  - TON Connect wallet integration
  - Telegram theme support
- Project infrastructure
  - Package configuration
  - TypeScript setup
  - Testing framework
  - Build scripts

[Unreleased]: https://github.com/your-org/tolk-flow/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/your-org/tolk-flow/releases/tag/v0.1.0
