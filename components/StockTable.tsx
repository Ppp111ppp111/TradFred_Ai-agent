import React, { useEffect, useState } from 'react';
import { Stock } from '../types';
import { getTopStocks } from '../services/stockService';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

interface StockTableProps {
  onSelectStock: (ticker: string) => void;
}

const StockTable: React.FC<StockTableProps> = ({ onSelectStock }) => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchStocks = async (p: number) => {
    setLoading(true);
    const data = await getTopStocks(p);
    setStocks(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchStocks(page);
    
    // Auto-refresh table data every 5 seconds to simulate dashboard activity
    const interval = setInterval(() => {
        fetchStocks(page);
    }, 5000);
    return () => clearInterval(interval);
  }, [page]);

  return (
    <div className="bg-gray-850 rounded-xl border border-gray-700 shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity size={18} className="text-emerald-400"/> Market Movers
        </h2>
        <div className="flex gap-2">
            {[1, 2, 3].map(p => (
                <button 
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-1 text-xs rounded transition-colors ${page === p ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
                >
                    Page {p}
                </button>
            ))}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-400">
          <thead className="bg-gray-800 text-gray-200 font-medium">
            <tr>
              <th className="p-4">Symbol</th>
              <th className="p-4">Last</th>
              <th className="p-4">Change</th>
              <th className="p-4">% Chg</th>
              <th className="p-4 hidden md:table-cell">High</th>
              <th className="p-4 hidden md:table-cell">Low</th>
              <th className="p-4 hidden lg:table-cell">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {loading ? (
                // Skeleton loading
                [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                        <td className="p-4"><div className="h-4 bg-gray-700 rounded w-12"></div></td>
                        <td className="p-4"><div className="h-4 bg-gray-700 rounded w-16"></div></td>
                        <td className="p-4"><div className="h-4 bg-gray-700 rounded w-12"></div></td>
                        <td className="p-4"><div className="h-4 bg-gray-700 rounded w-12"></div></td>
                        <td className="p-4 hidden md:table-cell"><div className="h-4 bg-gray-700 rounded w-12"></div></td>
                        <td className="p-4 hidden md:table-cell"><div className="h-4 bg-gray-700 rounded w-12"></div></td>
                        <td className="p-4 hidden lg:table-cell"><div className="h-4 bg-gray-700 rounded w-24"></div></td>
                    </tr>
                ))
            ) : (
                stocks.map((stock) => {
                  const isUp = stock.change >= 0;
                  return (
                    <tr 
                        key={stock.ticker} 
                        onClick={() => onSelectStock(stock.ticker)}
                        className="hover:bg-gray-750 cursor-pointer transition-colors group"
                    >
                      <td className="p-4 font-bold text-white group-hover:text-emerald-400 transition-colors">
                        {stock.ticker}
                        <div className="text-xs text-gray-500 font-normal">{stock.name}</div>
                      </td>
                      <td className="p-4 text-white">${stock.price.toFixed(2)}</td>
                      <td className={`p-4 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isUp ? '+' : ''}{stock.change.toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                            {isUp ? <ArrowUpRight size={12} className="mr-1"/> : <ArrowDownRight size={12} className="mr-1"/>}
                            {stock.changePercent.toFixed(2)}%
                        </span>
                      </td>
                      <td className="p-4 hidden md:table-cell text-gray-300">${stock.high.toFixed(2)}</td>
                      <td className="p-4 hidden md:table-cell text-gray-300">${stock.low.toFixed(2)}</td>
                      <td className="p-4 hidden lg:table-cell text-xs text-gray-500">
                        {new Date(stock.lastUpdated).toLocaleTimeString()}
                      </td>
                    </tr>
                  );
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockTable;