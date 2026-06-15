import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import StockCard from './StockCard';

const API_URL = 'http://localhost:3001';
const SUPPORTED_STOCKS = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

const STOCK_NAMES = {
  GOOG: 'Alphabet Inc.',
  TSLA: 'Tesla Inc.',
  AMZN: 'Amazon.com Inc.',
  META: 'Meta Platforms',
  NVDA: 'NVIDIA Corp.',
};

export default function Dashboard({ auth, onLogout }) {
  const [subscriptions, setSubscriptions] = useState(auth.subscriptions || []);
  const [prices, setPrices] = useState({});
  const [prevPrices, setPrevPrices] = useState({});
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(API_URL, { auth: { token: auth.token } });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('subscriptions', (subs) => setSubscriptions(subs));

    socket.on('prices', (newPrices) => {
      setPrices((prev) => {
        setPrevPrices(prev);
        return newPrices;
      });
    });

    socket.on('priceUpdate', (updates) => {
      setPrices((prev) => {
        setPrevPrices(prev);
        return { ...prev, ...updates };
      });
    });

    socket.on('error', (err) => console.error(err.message));

    return () => socket.disconnect();
  }, [auth.token]);

  const handleSubscribe = (ticker) => {
    socketRef.current?.emit('subscribe', ticker);
  };

  const handleUnsubscribe = (ticker) => {
    socketRef.current?.emit('unsubscribe', ticker);
  };

  const availableStocks = SUPPORTED_STOCKS.filter((s) => !subscriptions.includes(s));

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <span className="logo-sm">📈</span>
          <div>
            <h1>Stock Broker Dashboard</h1>
            <p className="user-email">{auth.email}</p>
          </div>
        </div>
        <div className="header-right">
          <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
          <span className="status-text">{connected ? 'Live' : 'Disconnected'}</span>
          <button className="btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="subscribe-section">
          <h2>Subscribe to Stocks</h2>
          <p className="section-desc">
            Choose from supported tickers. Prices update every second via WebSocket.
          </p>
          <div className="ticker-buttons">
            {availableStocks.length === 0 ? (
              <p className="all-subscribed">You're subscribed to all supported stocks.</p>
            ) : (
              availableStocks.map((ticker) => (
                <button
                  key={ticker}
                  className="btn-subscribe"
                  onClick={() => handleSubscribe(ticker)}
                >
                  + {ticker}
                </button>
              ))
            )}
          </div>
        </section>

        <section className="portfolio-section">
          <h2>
            Your Portfolio
            <span className="count-badge">{subscriptions.length}</span>
          </h2>
          {subscriptions.length === 0 ? (
            <div className="empty-state">
              <p>No stocks subscribed yet.</p>
              <p>Click a ticker above to start tracking live prices.</p>
            </div>
          ) : (
            <div className="stock-grid">
              {subscriptions.map((ticker) => (
                <StockCard
                  key={ticker}
                  ticker={ticker}
                  name={STOCK_NAMES[ticker]}
                  price={prices[ticker]}
                  prevPrice={prevPrices[ticker]}
                  onUnsubscribe={() => handleUnsubscribe(ticker)}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
