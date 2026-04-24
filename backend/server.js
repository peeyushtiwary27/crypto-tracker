const express = require('express');
const cors = require('cors');
const axios = require('axios');
const StellarSdk = require('stellar-sdk');


const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Set up Stellar testnet
const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');



// 1. Fetch Prices (CoinGecko)
let priceCache = { data: null, timestamp: 0 };
app.get('/api/prices', async (req, res) => {
  try {
    const now = Date.now();
    // Cache for 10 seconds
    if (priceCache.data && (now - priceCache.timestamp < 10000)) {
      return res.json(priceCache.data);
    }
    const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=stellar,bitcoin&vs_currencies=usd');
    priceCache = { data: response.data, timestamp: now };
    res.json(priceCache.data);
  } catch (error) {
    console.error('Error fetching prices:', error);
    res.status(500).json({ error: 'Failed to fetch prices' });
  }
});

// 2. Fund Wallet via Friendbot (for Testnet Freighter wallets)
app.post('/api/wallet/fund/:publicKey', async (req, res) => {
  try {
    const { publicKey } = req.params;
    
    // Fund it with Friendbot
    try {
      await axios.get(`https://friendbot.stellar.org?addr=${publicKey}`);
      res.json({ publicKey, message: 'Wallet successfully funded on Testnet via Friendbot.' });
    } catch (e) {
      console.error('Friendbot funding failed:', e.response?.data || e.message);
      return res.status(500).json({ error: 'Failed to fund wallet with Friendbot. It might already be funded.' });
    }
  } catch (error) {
    console.error('Error funding wallet:', error);
    res.status(500).json({ error: 'Failed to fund wallet' });
  }
});

// 3. Get Wallet Balance
app.get('/api/wallet/balance/:publicKey', async (req, res) => {
  try {
    const { publicKey } = req.params;
    const account = await server.loadAccount(publicKey);
    const xlmBalance = account.balances.find(b => b.asset_type === 'native');
    res.json({ balance: xlmBalance ? xlmBalance.balance : '0' });
  } catch (error) {
    console.error('Error fetching balance:', error);
    res.status(500).json({ error: 'Failed to fetch balance' });
  }
});

// 4. Get Transactions
app.get('/api/wallet/transactions/:publicKey', async (req, res) => {
  try {
    const { publicKey } = req.params;
    const payments = await server.payments()
      .forAccount(publicKey)
      .order('desc')
      .limit(10)
      .call();

    const formattedTxs = payments.records.map(record => ({
      id: record.id,
      amount: record.amount || '0', // Some operations don't have amount
      asset_type: record.asset_type || 'native',
      from: record.from,
      to: record.to,
      created_at: record.created_at,
      type: record.type
    }));

    res.json(formattedTxs);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
