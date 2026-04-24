import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [prices, setPrices] = useState({ stellar: { usd: 0 }, bitcoin: { usd: 0 } });
  const [wallet, setWallet] = useState(null);
  const [balance, setBalance] = useState('0');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch prices periodically
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await axios.get(`${API_BASE}/prices`);
        setPrices(res.data);
      } catch (err) {
        console.error('Failed to fetch prices', err);
      }
    };
    
    fetchPrices();
    const interval = setInterval(fetchPrices, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  // Fetch balance and transactions when wallet changes
  useEffect(() => {
    if (wallet) {
      fetchWalletData(wallet);
    }
  }, [wallet]);

  const fetchWalletData = async (pubKey) => {
    try {
      const balRes = await axios.get(`${API_BASE}/wallet/balance/${pubKey}`);
      setBalance(balRes.data.balance);
      
      const txRes = await axios.get(`${API_BASE}/wallet/transactions/${pubKey}`);
      setTransactions(txRes.data);
    } catch (err) {
      console.error('Failed to fetch wallet data', err);
    }
  };

  const createWallet = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/wallet/create`);
      setWallet(res.data.publicKey);
    } catch (err) {
      alert('Failed to create wallet');
    }
    setLoading(false);
  };

  const portfolioValue = (parseFloat(balance) * (prices.stellar?.usd || 0)).toFixed(2);

  return (
    <div className="app-container">
      <header className="header">
        <h1>Stellar Crypto Tracker</h1>
        <p>Live prices and Testnet wallet dashboard</p>
      </header>

      {/* Prices Section */}
      <section className="card prices-grid">
        <div className="price-card">
          <span className="crypto-name">Stellar (XLM)</span>
          <span className="crypto-price">${prices.stellar?.usd || '...'}</span>
        </div>
        <div className="price-card">
          <span className="crypto-name">Bitcoin (BTC)</span>
          <span className="crypto-price">${prices.bitcoin?.usd || '...'}</span>
        </div>
      </section>

      {/* Wallet Section */}
      <section className="card wallet-section">
        <h2>Wallet</h2>
        {!wallet ? (
          <button className="btn" onClick={createWallet} disabled={loading}>
            {loading ? 'Creating & Funding...' : 'Create Testnet Wallet'}
          </button>
        ) : (
          <>
            <div className="info-row">
              <span className="info-label">Public Key</span>
              <span className="info-value">{wallet.substring(0, 8)}...{wallet.substring(wallet.length - 8)}</span>
            </div>
            <div className="info-row">
              <span className="info-label">XLM Balance</span>
              <span className="info-value" style={{fontSize: '1.25rem', fontWeight: 'bold'}}>{balance} XLM</span>
            </div>
            <button className="btn" onClick={() => fetchWalletData(wallet)}>Refresh Balance</button>
          </>
        )}
      </section>

      {/* Portfolio Value Section */}
      {wallet && (
        <section className="card portfolio-value">
          <h3>Total Portfolio Value</h3>
          <div className="total">${portfolioValue}</div>
        </section>
      )}

      {/* Transactions Section */}
      {wallet && transactions.length > 0 && (
        <section className="card transactions-section">
          <h2>Recent Transactions</h2>
          <div className="tx-list">
            {transactions.map((tx) => (
              <div key={tx.id} className="tx-item">
                <span className="tx-date">{new Date(tx.created_at).toLocaleString()}</span>
                <span>{tx.type}</span>
                <span className="tx-amount">{tx.amount} {tx.asset_type === 'native' ? 'XLM' : tx.asset_type}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default App;
