export default function StockCard({ ticker, name, price, prevPrice, onUnsubscribe }) {
  const formatted = price != null ? price.toFixed(2) : '—';

  let direction = 'neutral';
  if (price != null && prevPrice != null) {
    if (price > prevPrice) direction = 'up';
    else if (price < prevPrice) direction = 'down';
  }

  const change =
    price != null && prevPrice != null
      ? (((price - prevPrice) / prevPrice) * 100).toFixed(2)
      : null;

  return (
    <div className={`stock-card ${direction}`}>
      <div className="stock-card-header">
        <div>
          <span className="ticker">{ticker}</span>
          <span className="stock-name">{name}</span>
        </div>
        <button className="btn-unsub" onClick={onUnsubscribe} title="Unsubscribe">
          ✕
        </button>
      </div>
      <div className="stock-price">
        <span className="price-value">${formatted}</span>
        {change != null && (
          <span className={`price-change ${direction}`}>
            {direction === 'up' ? '▲' : direction === 'down' ? '▼' : '—'} {change}%
          </span>
        )}
      </div>
      <div className="live-indicator">
        <span className="pulse" /> Live
      </div>
    </div>
  );
}
