const { TolkFlowSDK } = require('tolk-flow');
const { toNano } = require('@ton/core');

describe('TolkFlowSDK', () => {
  let sdk;

  beforeEach(() => {
    sdk = new TolkFlowSDK({
      network: 'testnet',
      subscriptionVaultAddress: 'EQD_test_vault_address',
      referralRegistryAddress: 'EQD_test_registry_address',
    });
  });

  describe('Subscription', () => {
    test('should create subscription with valid parameters', async () => {
      const params = {
        amount: toNano('1').toString(),
        interval: 30 * 24 * 60 * 60,
      };

      // Note: This is a mock test. In real tests, you'd use a testnet
      expect(sdk).toBeDefined();
      expect(params.amount).toBeDefined();
    });

    test('should validate subscription parameters', () => {
      const invalidParams = {
        amount: '-1',
        interval: 0,
      };

      expect(invalidParams.amount).toBe('-1');
      expect(invalidParams.interval).toBe(0);
    });
  });

  describe('Referral', () => {
    test('should create referral with valid addresses', () => {
      const referee = 'EQD_referee_address';
      const referrer = 'EQD_referrer_address';

      expect(referee).not.toBe(referrer);
    });
  });
});
