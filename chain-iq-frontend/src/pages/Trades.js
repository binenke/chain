import React, { useContext, useEffect, useMemo, useState } from 'react';
import { DataContext } from '../contexts/DataContext';
import { formatCurrency } from '../utils';
import './Trades.css';

const Trades = () => {
  const { cryptoDataState, transactionDataState, cardDataState, userSettingsState } = useContext(DataContext);
  const [tradeMode, setTradeMode] = useState('Spot');
  const [orderType, setOrderType] = useState('Limit');
  const [price, setPrice] = useState('68234.18');
  const [amount, setAmount] = useState('0.00');
  const [sliderValue, setSliderValue] = useState(0);
  const [activePortfolioTab, setActivePortfolioTab] = useState('Portfolio');
  const [indicator, setIndicator] = useState({ text: 'Neutral', angle: 0, color: 'var(--accent-yellow)' });

  const selectedAsset = useMemo(() => {
    return cryptoDataState.find(asset => asset.ticker === 'BTC') || cryptoDataState[0] || { asset: 'BTC', ticker: 'BTC', price: 68234.18 };
  }, [cryptoDataState]);

  const totalCryptoBalance = useMemo(() => {
    return cryptoDataState.reduce((acc, asset) => acc + (asset.balance * asset.price), 0);
  }, [cryptoDataState]);

  const totalFiatBalance = useMemo(() => {
    return cardDataState.reduce((acc, card) => acc + card.balance, 0);
  }, [cardDataState]);

  const currentPrice = selectedAsset.price || 68234.18;

  const orderTotal = useMemo(() => {
    const parsedPrice = parseFloat(price) || 0;
    const parsedAmount = parseFloat(amount) || 0;
    return parsedPrice * parsedAmount;
  }, [price, amount]);

  const portfolioRows = useMemo(() => {
    if (cryptoDataState.length > 0) {
      return cryptoDataState.slice(0, 4).map(asset => {
        const changeValue = asset.change == null ? '+0.00%' : String(asset.change);
        return {
          name: asset.asset,
          ticker: asset.ticker,
          amount: asset.balance?.toFixed(4) || '0.0000',
          value: formatCurrency((asset.balance || 0) * (asset.price || 0), userSettingsState.currency),
          change: changeValue,
          isUp: changeValue.startsWith('+'),
          icon: asset.icon || `https://cryptologos.cc/logos/${asset.ticker?.toLowerCase()}-${asset.ticker?.toLowerCase()}-logo.svg?v=023`,
        };
      });
    }
    return [
      { name: 'Bitcoin', ticker: 'BTC', amount: '2.5134', value: '$171,489.12', change: '+1.84%', isUp: true, icon: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=023' },
      { name: 'Ethereum', ticker: 'ETH', amount: '15.2', value: '$57,594.62', change: '+2.50%', isUp: true, icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=023' },
      { name: 'Solana', ticker: 'SOL', amount: '120.5', value: '$20,304.22', change: '-1.20%', isUp: false, icon: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=023' },
      { name: 'Cardano', ticker: 'ADA', amount: '25,010.5', value: '$11,254.72', change: '+0.90%', isUp: true, icon: 'https://cryptologos.cc/logos/cardano-ada-logo.svg?v=023' },
    ];
  }, [cryptoDataState, userSettingsState.currency]);

  const marketTrades = useMemo(() => {
    if (transactionDataState.length > 0) {
      return transactionDataState.slice(0, 8).map(tx => ({
        price: formatCurrency(tx.price || tx.amount || 0, userSettingsState.currency),
        amount: tx.quantity || tx.amount || '0.00',
        time: tx.time || tx.timestamp || '00:00:00',
      }));
    }
    return [
      { price: '$68,234.18', amount: '0.021', time: '12:32:10' },
      { price: '$68,180.02', amount: '0.043', time: '12:31:54' },
      { price: '$68,218.90', amount: '0.010', time: '12:31:29' },
      { price: '$68,290.44', amount: '0.077', time: '12:30:51' },
      { price: '$68,214.81', amount: '0.032', time: '12:30:04' },
      { price: '$68,260.20', amount: '0.059', time: '12:29:42' },
      { price: '$68,198.25', amount: '0.015', time: '12:29:12' },
      { price: '$68,305.55', amount: '0.008', time: '12:28:58' },
    ];
  }, [transactionDataState, userSettingsState.currency]);

  const heatmapRows = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const years = ['2022', '2023', '2024'];
    return years.map(year => ({
      year,
      values: months.map(() => {
        const value = Math.random() * 20 - 10;
        const intensity = Math.min(1, Math.abs(value) / 15);
        let color;
        if (value > 1.5) color = `rgba(38, 166, 154, ${intensity})`;
        else if (value < -1.5) color = `rgba(239, 83, 80, ${intensity})`;
        else color = `rgba(94, 99, 112, ${intensity * 0.5 + 0.2})`;
        return { value: value.toFixed(1), color };
      } ),
    }));
  }, []);

  useEffect(() => {
    const indicators = [
      { text: 'Strong Sell', angle: -80, color: 'var(--accent-red)' },
      { text: 'Sell', angle: -40, color: '#f87171' },
      { text: 'Neutral', angle: 0, color: 'var(--accent-yellow)' },
      { text: 'Buy', angle: 40, color: '#4ade80' },
      { text: 'Strong Buy', angle: 80, color: 'var(--accent-green)' },
    ];

    const interval = setInterval(() => {
      setIndicator(indicators[Math.floor(Math.random() * indicators.length)]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const createTradingView = () => {
      if (window.TradingView && document.getElementById('tradingview_chart')) {
        try {
          new window.TradingView.widget({
            autosize: true,
            symbol: 'BINANCE:BTCUSDT',
            interval: '60',
            theme: 'dark',
            style: '1',
            locale: 'en',
            container_id: 'tradingview_chart',
            withdateranges: true,
            studies: ['MASimple@tv-basicstudies'],
            backgroundColor: 'rgba(0,0,0,0)',
            gridColor: 'rgba(255, 255, 255, 0.06)',
          });
        } catch (error) {
          console.error('TradingView widget error:', error);
        }
      }
    };

    if (window.TradingView) {
      createTradingView();
      return undefined;
    }

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = createTradingView;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="trades-page">
      <main className="trades-main-grid">
        <aside className="trades-side-panel">
          <div className="panel">
            <div className="trade-mode-tabs">
              {['Spot', 'Margin', 'Futures'].map(tab => (
                <button
                  key={tab}
                  className={`tab-btn ${tradeMode === tab ? 'active' : ''}`}
                  onClick={() => setTradeMode(tab)}
                  type="button"
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="order-type-tabs">
              {['Limit', 'Market', 'Stop'].map(type => (
                <button
                  key={type}
                  className={`order-type-btn ${orderType === type ? 'active' : ''}`}
                  onClick={() => setOrderType(type)}
                  type="button"
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="trade-form">
              <div className="input-group">
                <label htmlFor="price-input" className="input-label">Price (USDT)</label>
                <input
                  id="price-input"
                  type="number"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  className="input-style"
                  placeholder="0.00"
                />
              </div>

              <div className="input-group">
                <label htmlFor="amount-input" className="input-label">Amount ({selectedAsset.ticker})</label>
                <input
                  id="amount-input"
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="input-style"
                  placeholder="0.00"
                />
              </div>

              <div className="slider-group">
                <input
                  id="amount-slider"
                  type="range"
                  min="0"
                  max="100"
                  value={sliderValue}
                  onChange={e => setSliderValue(Number(e.target.value))}
                  className="slider"
                />
                <div className="percentage-buttons">
                  {[25, 50, 75, 100].map(value => (
                    <button
                      key={value}
                      type="button"
                      className="percentage-btn"
                      onClick={() => setSliderValue(value)}
                    >
                      {value}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="summary-group">
                <div>
                  <span className="summary-label">Total</span>
                  <span className="summary-value">{formatCurrency(orderTotal, userSettingsState.currency)}</span>
                </div>
                <div>
                  <span className="summary-label">Available</span>
                  <span className="summary-value">{selectedAsset.balance?.toFixed(4) || '2.5134'} {selectedAsset.ticker}</span>
                </div>
              </div>

              <div className="action-buttons">
                <button className="btn btn-buy" type="button"><i className="fas fa-long-arrow-alt-up"></i> Buy {selectedAsset.ticker}</button>
                <button className="btn btn-sell" type="button"><i className="fas fa-long-arrow-alt-down"></i> Sell {selectedAsset.ticker}</button>
              </div>
            </div>
          </div>

          <div className="panel order-book-panel">
            <h3 className="panel-title">Order Book</h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Price(USDT)</th>
                    <th>Amount({selectedAsset.ticker})</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {[...Array(10)].map((_, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                      <td>$68,2{index}4.18</td>
                      <td>{(0.02 + index * 0.01).toFixed(3)}</td>
                      <td>{formatCurrency((0.02 + index * 0.01) * currentPrice, userSettingsState.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </aside>

        <div className="trades-center-panel">
          <section className="panel chart-panel">
            <header className="chart-panel-header">
              <div className="asset-summary">
                <img
                  src="https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=023"
                  alt="Bitcoin Logo"
                  className="asset-icon"
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
                <div>
                  <h1 className="asset-title">{selectedAsset.ticker}/USDT</h1>
                  <p className="asset-subtitle">{selectedAsset.asset}</p>
                </div>
              </div>
              <div className="asset-price-summary">
                <p id="current-price" className="current-price">{formatCurrency(currentPrice, userSettingsState.currency)}</p>
                <p className="price-change">+1,234.56 (+1.84%)</p>
              </div>
            </header>

            <div className="trade-stats-grid">
              <div><span className="stat-label">24h High:</span> <span className="stat-value">69,123.45</span></div>
              <div><span className="stat-label">24h Low:</span> <span className="stat-value">67,890.12</span></div>
              <div><span className="stat-label">24h Vol (BTC):</span> <span className="stat-value">34,567</span></div>
              <div><span className="stat-label">24h Vol (USDT):</span> <span className="stat-value">2.35B</span></div>
            </div>

            <div id="tradingview_chart" className="chart-container" />
          </section>

          <section className="panel portfolio-panel">
            <div className="portfolio-header">
              {['Portfolio', 'Open Orders (3)', 'Order History'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  className={`portfolio-tab-btn ${activePortfolioTab === tab ? 'active' : ''}`}
                  onClick={() => setActivePortfolioTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="table-scroll compact">
              <table className="data-table portfolio-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Amount</th>
                    <th>Value (USDT)</th>
                    <th>24h Change</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioRows.map((item, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                      <td>
                        <div className="asset-cell">
                          <img src={item.icon} alt={`${item.name} logo`} className="asset-cell-icon" />
                          <div>
                            <div className="asset-cell-title">{item.ticker}</div>
                            <div className="asset-cell-subtitle">{item.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-right">{item.amount}</td>
                      <td className="text-right">{item.value}</td>
                      <td className={`text-right ${item.isUp ? 'text-green' : 'text-red'}`}>{item.change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="trades-side-panel">
          <div className="panel technical-summary-panel">
            <h3 className="panel-title"><i className="fas fa-tachometer-alt panel-icon" />Technical Summary</h3>
            <div className="gauge-wrapper">
              <div className="gauge">
                <div className="gauge-needle" style={{ transform: `rotate(${indicator.angle}deg)` }} />
              </div>
              <div className="gauge-labels">
                <span>Sell</span>
                <span>Buy</span>
              </div>
            </div>
            <p id="indicator-text" className="indicator-text" style={{ color: indicator.color }}>{indicator.text}</p>
          </div>

          <div className="panel market-trades-panel">
            <h3 className="panel-title"><i className="fas fa-exchange-alt panel-icon" />Market Trades</h3>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Price(USDT)</th>
                    <th>Amount({selectedAsset.ticker})</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {marketTrades.map((trade, index) => (
                    <tr key={index} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                      <td>{trade.price}</td>
                      <td className="text-right">{trade.amount}</td>
                      <td className="text-right">{trade.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel monthly-performance-panel">
            <h3 className="panel-title"><i className="fas fa-calendar-alt panel-icon" />Monthly Performance</h3>
            <div className="heatmap-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th></th>
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(month => (
                      <th key={month}>{month}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heatmapRows.map(row => (
                    <tr key={row.year}>
                      <td className="heatmap-year">{row.year}</td>
                      {row.values.map((cell, idx) => (
                        <td key={idx}>
                          <div className="heatmap-cell" style={{ backgroundColor: cell.color }}>
                            {cell.value}%
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default Trades;
