import React, { useState, useEffect } from 'react';
import { useTonConnect } from '../hooks/useTonConnect';
import { toNano } from '@ton/core';

export function SubscriptionManager() {
  const { tonConnectUI, sdk, userAddress, isConnected } = useTonConnect();
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userAddress) {
      loadSubscriptionStatus();
    }
  }, [userAddress]);

  async function loadSubscriptionStatus() {
    if (!userAddress) return;

    try {
      const status = await sdk.checkStatus(userAddress);
      setStatus(status);
    } catch (error) {
      console.error('Failed to load subscription:', error);
    }
  }

  async function handleSubscribe() {
    if (!isConnected) {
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
        showNotification('Subscription created successfully! 🎉');
        await loadSubscriptionStatus();
      } else {
        showNotification('Failed to create subscription: ' + result.error, 'error');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      showNotification('An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    if (!userAddress) return;

    if (!window.confirm('Are you sure you want to cancel your subscription?')) {
      return;
    }

    setLoading(true);
    try {
      const result = await sdk.cancelSubscription(userAddress);

      if (result.success) {
        showNotification('Subscription cancelled');
        await loadSubscriptionStatus();
      } else {
        showNotification('Failed to cancel: ' + result.error, 'error');
      }
    } catch (error) {
      console.error('Cancel error:', error);
      showNotification('An error occurred', 'error');
    } finally {
      setLoading(false);
    }
  }

  function showNotification(message: string, type: 'success' | 'error' = 'success') {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.showAlert(message);
    } else {
      alert(message);
    }
  }

  if (!isConnected) {
    return (
      <div className="card">
        <h2>💎 Premium Subscription</h2>
        <p>Get access to premium features for just 1 TON/month</p>
        <ul style={{ marginBottom: '16px', paddingLeft: '20px' }}>
          <li>Unlimited access to all features</li>
          <li>Priority support</li>
          <li>No ads</li>
          <li>Exclusive content</li>
        </ul>
        <button onClick={() => tonConnectUI.openModal()}>
          Connect Wallet to Subscribe
        </button>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="card">
        <h2>💎 Premium Subscription</h2>
        <p>Subscribe to unlock all premium features</p>
        <div className="details">
          <p>💰 Price: 1 TON per month</p>
          <p>⏰ Billing: Automatic monthly</p>
          <p>❌ Cancel anytime</p>
        </div>
        <button onClick={handleSubscribe} disabled={loading}>
          {loading ? 'Processing...' : 'Subscribe Now'}
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>💎 Your Subscription</h2>
      <div className="status">
        <span className={`status-badge ${status.isActive ? 'active' : 'inactive'}`}>
          {status.isActive ? '✓ Active' : '✗ Inactive'}
        </span>
      </div>
      <div className="details">
        <p>📅 Next payment: {status.nextPayment.toLocaleDateString()}</p>
        <p>💸 Total paid: {(parseFloat(status.totalPaid) / 1e9).toFixed(2)} TON</p>
        {status.isPaymentDue && (
          <p style={{ color: 'orange' }}>⚠️ Payment is due</p>
        )}
      </div>
      {status.isActive ? (
        <button className="secondary" onClick={handleCancel} disabled={loading}>
          {loading ? 'Processing...' : 'Cancel Subscription'}
        </button>
      ) : (
        <button onClick={handleSubscribe} disabled={loading}>
          {loading ? 'Processing...' : 'Reactivate Subscription'}
        </button>
      )}
    </div>
  );
}
