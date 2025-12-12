import React, { useEffect, useState } from 'react';
import { Stock, TechnicalIndicators, NewsItem } from '../types';
import { getStockDetail, getTechnicalIndicators, getMarketNews } from '../services/stockService';
import StockChart from './StockChart';
import { ArrowLeft, TrendingUp, TrendingDown, BarChart2, DollarSign, Clock } from 'lucide-react';

interface StockDetailProps {
  ticker: string;
  onBack: () => void;
  onOpenChat: () => void;
}

const StockDetail: React.FC<StockDetailProps> = ({ ticker, onBack, onOpenChat }) => {
  const [stock, setStock] = useState<Stock | null>(null);
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    // Initial fetch
    const loadData = async () => {
        const s = await getStockDetail(ticker);
        const i = await getTechnicalIndicators(ticker);
        const n = await getMarketNews(ticker);
        setStock(s);
        setIndicators(i);
        setNews(n);
    };
    loadData();

    // Live updates for price
    const interval = setInterval(async () => {
        const s = await getStockDetail(ticker);
        setStock(s);
    }, 2000);

    return () => clearInterval(interval);
  }, [ticker]);

  if (!stock) return <div className="p-12 text-center text-gray-500 animate-pulse">Loading Asset Data...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Navigation & Header */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={20} /> Back to Dashboard
        </button>
        <button 
            onClick={onOpenChat}
            className="hidden md:flex bg-gray-800 hover:bg-gray-700 text-emerald-400 px-4 py-2 rounded-lg items-center gap-2 border border-gray-700 transition-colors"
        >
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            Ask AI about {ticker}
        </button>
      </div>

      {/* Main Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <div className="bg-gray-850 p-6 rounded-2xl border border-gray-700 shadow-xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-1">{stock.ticker}</h1>
                        <p className="text-gray-400 text-lg">{stock.name}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-mono text-white">${stock.price.toFixed(2)}</div>
                        <div className={`flex items-center justify-end gap-1 ${stock.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {stock.change >= 0 ? <TrendingUp size={20}/> : <TrendingDown size={20}/>}
                            <span className="font-semibold">{stock.change > 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)</span>
                        </div>
                    </div>
                </div>
                
                {/* Chart Area */}
                <div className="h-[400px]">
                    <StockChart ticker={ticker} />
                </div>
            </div>

            {/* Technicals */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-850 p-4 rounded-xl border border-gray-700">
                    <div className="text-gray-500 text-xs uppercase mb-1">RSI (14)</div>
                    <div className="text-2xl font-semibold text-white">{indicators?.rsi.toFixed(2) || '--'}</div>
                    <div className="text-xs text-gray-400 mt-1">Relative Strength Index</div>
                </div>
                <div className="bg-gray-850 p-4 rounded-xl border border-gray-700">
                    <div className="text-gray-500 text-xs uppercase mb-1">MACD</div>
                    <div className="text-2xl font-semibold text-white">{indicators?.macd.value.toFixed(3) || '--'}</div>
                    <div className="text-xs text-gray-400 mt-1">Signal: {indicators?.macd.signal.toFixed(3)}</div>
                </div>
                <div className="bg-gray-850 p-4 rounded-xl border border-gray-700">
                    <div className="text-gray-500 text-xs uppercase mb-1">EMA (200)</div>
                    <div className="text-2xl font-semibold text-white">{indicators?.ema.toFixed(2) || '--'}</div>
                    <div className="text-xs text-gray-400 mt-1">Exponential Moving Avg</div>
                </div>
            </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
             {/* Stats */}
            <div className="bg-gray-850 p-6 rounded-2xl border border-gray-700">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <BarChart2 size={18} className="text-emerald-400"/> Key Statistics
                </h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                        <span className="text-gray-400 text-sm">Open</span>
                        <span className="text-white font-mono">${(stock.price - stock.change).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                        <span className="text-gray-400 text-sm">High</span>
                        <span className="text-white font-mono">${stock.high.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                        <span className="text-gray-400 text-sm">Low</span>
                        <span className="text-white font-mono">${stock.low.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-700">
                        <span className="text-gray-400 text-sm">Volume</span>
                        <span className="text-white font-mono">{(stock.volume / 1000000).toFixed(2)}M</span>
                    </div>
                </div>
            </div>

            {/* News */}
            <div className="bg-gray-850 p-6 rounded-2xl border border-gray-700">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Clock size={18} className="text-blue-400"/> Recent News
                </h3>
                <div className="space-y-4">
                    {news.map(item => (
                        <a key={item.id} href={item.url} className="block group">
                            <h4 className="text-gray-200 text-sm font-medium group-hover:text-emerald-400 transition-colors line-clamp-2">{item.title}</h4>
                            <div className="flex justify-between items-center mt-1">
                                <span className="text-xs text-gray-500">{item.source} • {item.time}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${item.sentiment === 'Positive' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-400'}`}>
                                    {item.sentiment}
                                </span>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetail;