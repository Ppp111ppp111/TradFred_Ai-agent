import React, { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { StockHistoryPoint } from '../types';
import { getStockHistory } from '../services/stockService';

interface StockChartProps {
  ticker: string;
  color?: string;
}

const StockChart: React.FC<StockChartProps> = ({ ticker, color = "#10b981" }) => {
  const [data, setData] = useState<StockHistoryPoint[]>([]);

  useEffect(() => {
    // Initial Load
    getStockHistory(ticker).then(setData);

    // Simulation of live updates (append new point, remove old)
    const interval = setInterval(() => {
      setData(prev => {
        if (prev.length === 0) return prev;
        const last = prev[prev.length - 1];
        const nextTime = new Date();
        
        // Simple random walk for visual continuity
        const change = (Math.random() - 0.5) * 2; 
        const nextPrice = last.price + change;
        
        const newPoint: StockHistoryPoint = {
          time: nextTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          price: nextPrice,
          open: last.price,
          close: nextPrice,
          high: nextPrice + 0.5,
          low: nextPrice - 0.5
        };
        
        return [...prev.slice(1), newPoint];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [ticker]);

  return (
    <div className="w-full h-full min-h-[300px] bg-gray-850 rounded-xl p-4 border border-gray-700 shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">Live Price Action: <span className="text-white font-bold">{ticker}</span></h3>
        <div className="flex gap-2">
            <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">1H</span>
            <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">1D</span>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">LIVE</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#9ca3af" 
            tick={{fontSize: 12}} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            stroke="#9ca3af" 
            tick={{fontSize: 12}}
            orientation="right"
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
            itemStyle={{ color: '#10b981' }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockChart;