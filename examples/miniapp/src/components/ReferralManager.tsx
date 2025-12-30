import React, { useState, useEffect } from 'react';
import { useTonConnect } from '../hooks/useTonConnect';

export function ReferralManager() {
  const { sdk, userAddress, isConnected } = useTonConnect();
  const [stats, setStats] = useState<any>(null);
  const [referralLink, setReferralLink] = useState('');

  useEffect(() => {
    if (userAddress) {
      loadReferralStats();
      generateReferralLink();
    }
  }, [userAddress]);

  async function loadReferralStats() {
    if (!userAddress) return;

    try {
      const stats = await sdk.getReferrerStats(userAddress);
      setStats(stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  function generateReferralLink() {
    if (!userAddress) return;

    const baseUrl = window.location.origin + window.location.pathname;
    const link = `${baseUrl}?ref=${userAddress}`;
    setReferralLink(link);
  }

  function handleShare() {
    const message = `🚀 Join me on this amazing app and get premium features!\n\nUse my referral link:`;
    
    // Use Telegram's share functionality
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(message)}`;
      tg.openTelegramLink(shareUrl);
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(referralLink);
      if (window.Telegram?.WebApp) {
        window.Telegram.WebApp.showAlert('Referral link copied to clipboard!');
      } else {
        alert('Referral link copied to clipboard!');
      }
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(referralLink);
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.showPopup({
        title: 'Copied!',
        message: 'Referral link copied to clipboard',
        buttons: [{ type: 'ok' }]
      });
    } else {
      alert('Referral link copied!');
    }
  }

  if (!isConnected) {
    return null;
  }

  return (
    <div className="card">
      <h2>🎁 Refer Friends, Earn TON</h2>
      
      {stats && (
        <div className="stats">
          <div className="stat-item">
            <span className="stat-value">{stats.totalReferrals}</span>
            <span className="stat-label">Total Referrals</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {(parseFloat(stats.totalEarnings) / 1e9).toFixed(4)}
            </span>
            <span className="stat-label">TON Earned</span>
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
          onClick={handleCopy}
        />
        <button onClick={handleShare}>Share</button>
      </div>

      <div className="info">
        💰 Earn 10% of subscription fees from users you refer! Share your link with friends and start earning passive income.
      </div>
    </div>
  );
}
