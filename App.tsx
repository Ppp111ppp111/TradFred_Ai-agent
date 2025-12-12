import React, { useState } from 'react';
import { ViewState } from './types';
import StockTable from './components/StockTable';
import StockChart from './components/StockChart';
import ChatPanel from './components/ChatPanel';
import StockDetail from './components/StockDetail';
import { LayoutDashboard, MessageSquare, Search, Settings, PieChart, Bell, Menu } from 'lucide-react';

function App() {
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false); // Controls mobile drawer visibility
  const [searchQuery, setSearchQuery] = useState('');

  const handleStockSelect = (ticker: string) => {
    setSelectedTicker(ticker);
    setView(ViewState.DETAIL);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
        handleStockSelect(searchQuery.toUpperCase());
        setSearchQuery('');
    }
  };

  const navigateHome = () => {
    setView(ViewState.DASHBOARD);
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-gray-200 flex font-sans">
      
      {/* AI Chat Sidebar (Replaces Navigation) */}
      <ChatPanel 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        onNavigateHome={navigateHome}
        contextTicker={view === ViewState.DETAIL ? selectedTicker || undefined : undefined}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full lg:ml-96 relative transition-all duration-300">
        {/* Top Header */}
        <header className="h-16 bg-[#0f1115]/80 backdrop-blur-md sticky top-0 z-20 border-b border-gray-800 px-6 flex justify-between items-center">
            {/* Mobile Menu Button */}
            <button 
                onClick={() => setIsChatOpen(true)}
                className="lg:hidden p-2 text-gray-400 hover:text-white mr-4"
            >
                <Menu size={24} />
            </button>

            <form onSubmit={handleSearch} className="flex-1 max-w-xl relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                    type="text" 
                    placeholder="Search tickers (e.g. AAPL, TSLA)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-700 text-sm text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
            </form>
            <div className="flex items-center gap-4 ml-4">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium border border-emerald-500/20">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    Market Open
                </div>
                <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    JS
                </div>
            </div>
        </header>

        {/* Content Body */}
        <div className="p-6 min-h-[calc(100vh-64px)]">
            {view === ViewState.DASHBOARD ? (
                <div className="space-y-6 animate-fade-in">
                    {/* Market Overview Hero */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                         {/* Main Chart */}
                        <div className="xl:col-span-2">
                             <StockChart ticker="SPY" color="#3b82f6" />
                        </div>
                        {/* Quick Stats */}
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-gray-700 flex flex-col justify-center shadow-lg">
                            <h3 className="text-gray-400 font-medium text-sm uppercase tracking-wider mb-2">Market Sentiment</h3>
                            <div className="flex items-baseline gap-2 mb-1">
                                <span className="text-4xl font-bold text-white">Bullish</span>
                                <span className="text-emerald-400 font-medium text-lg">+1.2%</span>
                            </div>
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                AI analysis detects strong institutional buying in Technology and Consumer Discretionary sectors today.
                            </p>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-700">
                                    <div className="text-xs text-gray-500">Vol. Ratio</div>
                                    <div className="text-white font-mono">1.15x</div>
                                </div>
                                <div className="bg-gray-950/50 p-3 rounded-lg border border-gray-700">
                                    <div className="text-xs text-gray-500">Put/Call</div>
                                    <div className="text-white font-mono">0.85</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stock List */}
                    <StockTable onSelectStock={handleStockSelect} />
                </div>
            ) : (
                <StockDetail 
                    ticker={selectedTicker!} 
                    onBack={() => setView(ViewState.DASHBOARD)}
                    onOpenChat={() => {
                        // For desktop this does nothing as it's always open, 
                        // for mobile it opens the drawer.
                        setIsChatOpen(true);
                    }}
                />
            )}
        </div>
      </main>
    </div>
  );
}

export default App;