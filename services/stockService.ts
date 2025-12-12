import { Stock, StockHistoryPoint, TechnicalIndicators, NewsItem } from '../types';

// Mock data generator for stock market simulation
const TICKERS = [
  { ticker: 'AAPL', name: 'Apple Inc.' },
  { ticker: 'TSLA', name: 'Tesla, Inc.' },
  { ticker: 'NVDA', name: 'NVIDIA Corp.' },
  { ticker: 'MSFT', name: 'Microsoft Corp.' },
  { ticker: 'AMZN', name: 'Amazon.com' },
  { ticker: 'GOOGL', name: 'Alphabet Inc.' },
  { ticker: 'META', name: 'Meta Platforms' },
  { ticker: 'AMD', name: 'Adv. Micro Devices' },
  { ticker: 'NFLX', name: 'Netflix Inc.' },
  { ticker: 'INTC', name: 'Intel Corp.' },
  // ... extra for pagination
  { ticker: 'PLTR', name: 'Palantir Tech' },
  { ticker: 'COIN', name: 'Coinbase Global' },
  { ticker: 'UBER', name: 'Uber Tech' },
  { ticker: 'ABNB', name: 'Airbnb Inc.' },
  { ticker: 'DIS', name: 'Walt Disney' },
];

let mockPrices: Record<string, number> = {};

// Initialize base prices
TICKERS.forEach(t => {
  mockPrices[t.ticker] = Math.random() * 200 + 50;
});

export const getTopStocks = async (page: number = 1, limit: number = 10): Promise<Stock[]> => {
  const start = (page - 1) * limit;
  const end = start + limit;
  const slicedTickers = TICKERS.slice(start, end);

  return slicedTickers.map(t => generateMockStock(t.ticker, t.name));
};

export const getStockDetail = async (ticker: string): Promise<Stock> => {
  const name = TICKERS.find(t => t.ticker === ticker)?.name || ticker;
  return generateMockStock(ticker, name);
};

export const getStockHistory = async (ticker: string, points: number = 50): Promise<StockHistoryPoint[]> => {
  let currentPrice = mockPrices[ticker] || 100;
  const history: StockHistoryPoint[] = [];
  const now = new Date();

  for (let i = points; i > 0; i--) {
    const time = new Date(now.getTime() - i * 60000); // 1 minute intervals
    const open = currentPrice;
    const volatility = currentPrice * 0.005;
    const change = (Math.random() - 0.5) * volatility;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;

    history.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      price: close,
      open, high, low, close
    });
    currentPrice = close;
  }
  return history;
};

export const getTechnicalIndicators = async (ticker: string): Promise<TechnicalIndicators> => {
  return {
    rsi: 30 + Math.random() * 40, // 30-70 range
    macd: {
      value: Math.random() * 2,
      signal: Math.random() * 2,
      histogram: Math.random() - 0.5
    },
    ema: mockPrices[ticker] || 100
  };
};

export const getMarketNews = async (ticker: string): Promise<NewsItem[]> => {
  return [
    {
      id: '1',
      title: `${ticker} breaks new daily high amidst sector rally`,
      source: 'Finance Daily',
      time: '10 min ago',
      sentiment: 'Positive',
      url: '#'
    },
    {
      id: '2',
      title: `Analyst updates targets for ${ticker}`,
      source: 'Market Watcher',
      time: '1 hour ago',
      sentiment: 'Neutral',
      url: '#'
    },
    {
      id: '3',
      title: `Volume spike detected in ${ticker} trading`,
      source: 'AlgoTrader',
      time: '2 hours ago',
      sentiment: 'Positive',
      url: '#'
    }
  ];
};

// Helper to generate a single stock snapshot
function generateMockStock(ticker: string, name: string): Stock {
  const basePrice = mockPrices[ticker];
  const volatility = basePrice * 0.02; // 2% daily volatility
  const currentPrice = basePrice + (Math.random() - 0.5) * 2;
  
  // Update mock price for persistence
  mockPrices[ticker] = currentPrice;

  const change = currentPrice - (basePrice - (Math.random() * volatility));
  const changePercent = (change / basePrice) * 100;

  return {
    ticker,
    name,
    price: parseFloat(currentPrice.toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(changePercent.toFixed(2)),
    high: parseFloat((currentPrice + Math.random() * 5).toFixed(2)),
    low: parseFloat((currentPrice - Math.random() * 5).toFixed(2)),
    volume: Math.floor(Math.random() * 10000000),
    lastUpdated: new Date().toISOString()
  };
}

// Simulates a WebSocket connection
export class StockWebSocket {
  private intervalId: any;
  private subscribers: Map<string, (data: Stock) => void> = new Map();

  connect(ticker: string, callback: (data: Stock) => void) {
    this.subscribers.set(ticker, callback);
    
    // Simulate live ticks every 1.5 seconds
    if (!this.intervalId) {
      this.intervalId = setInterval(() => {
        this.subscribers.forEach((cb, t) => {
          const name = TICKERS.find(tk => tk.ticker === t)?.name || t;
          cb(generateMockStock(t, name));
        });
      }, 1500);
    }
  }

  disconnect(ticker: string) {
    this.subscribers.delete(ticker);
    if (this.subscribers.size === 0 && this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}