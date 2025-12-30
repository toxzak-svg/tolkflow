# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

If you discover a security vulnerability in Tolk-Flow, please send an email to:

**security@tolkflow.dev** (replace with your actual security contact)

Please include:

1. Description of the vulnerability
2. Steps to reproduce
3. Potential impact
4. Suggested fix (if any)

### What to expect

- Acknowledgment within 48 hours
- Regular updates on the status
- Credit for responsible disclosure (if desired)

## Security Best Practices

### For Users

1. **Verify Contract Addresses**
   - Always verify contract addresses before integration
   - Use official sources only

2. **Test on Testnet First**
   - Test all operations on testnet before mainnet
   - Verify functionality with small amounts

3. **Wallet Security**
   - Never share private keys
   - Use hardware wallets for large amounts
   - Verify transaction details before signing

4. **Monitor Subscriptions**
   - Regularly check subscription status
   - Monitor for unexpected charges
   - Cancel unused subscriptions

### For Developers

1. **Smart Contract Security**
   - Audit contracts before deployment
   - Use established security patterns
   - Test edge cases thoroughly
   - Implement access controls

2. **SDK Integration**
   - Validate all user inputs
   - Handle errors gracefully
   - Use HTTPS for all communications
   - Implement rate limiting

3. **Key Management**
   - Never commit private keys
   - Use environment variables
   - Rotate API keys regularly
   - Use secure key storage

4. **Testing**
   - Test on testnet extensively
   - Verify gas costs
   - Test failure scenarios
   - Perform security audits

## Known Limitations

### Version 0.1.0

- Contracts are immutable after deployment
- No automatic payment retry mechanism
- Maximum referral share capped at 50%
- Single-tier subscription only

## Security Features

### Smart Contracts

- **Access Control**: Only authorized addresses can perform sensitive operations
- **Input Validation**: All parameters are validated before processing
- **Soft Failures**: Insufficient balance marks subscription inactive instead of reverting
- **Gas Optimization**: Minimal operations to reduce attack surface

### SDK

- **Type Safety**: TypeScript for compile-time error detection
- **Address Validation**: All addresses validated before transactions
- **Error Handling**: Comprehensive error handling and user feedback
- **Read-only Operations**: Get methods don't require gas or signing

## Audit Status

- [ ] External security audit pending
- [x] Internal code review completed
- [ ] Formal verification pending

## Updates

This security policy may be updated. Check back regularly for the latest version.

Last updated: December 30, 2025
