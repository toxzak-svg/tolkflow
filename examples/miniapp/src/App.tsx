import React, { useEffect } from 'react';
import { TonConnectUIProvider } from '@tonconnect/ui-react';
import { SubscriptionManager } from './components/SubscriptionManager';
import { ReferralManager } from './components/ReferralManager';

// Telegram WebApp instance
declare global {
  interface Window {
    Telegram?: {
      WebApp: any;
    };
  }
}

const manifestUrl = 'https://your-app.com/tonconnect-manifest.json';

function App() {
  useEffect(() => {
    // Initialize Telegram Mini App
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      // Set theme colors
      document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#ffffff');
      document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#000000');
      document.documentElement.style.setProperty('--tg-theme-hint-color', tg.themeParams.hint_color || '#999999');
      document.documentElement.style.setProperty('--tg-theme-link-color', tg.themeParams.link_color || '#2481cc');
      document.documentElement.style.setProperty('--tg-theme-button-color', tg.themeParams.button_color || '#2481cc');
      document.documentElement.style.setProperty('--tg-theme-button-text-color', tg.themeParams.button_text_color || '#ffffff');
    }
  }, []);

  return (
    <TonConnectUIProvider manifestUrl={manifestUrl}>
      <div className="app">
        <header>
          <h1>🚀 Premium Mini App</h1>
          <p>Powered by Tolk-Flow on TON</p>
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
