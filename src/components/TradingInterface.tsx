import { useState, useEffect } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, ShoppingCart } from 'lucide-react';

interface TradingInterfaceProps {
  balance: number;
  stocks: any[];
  onTrade: (amount: number, type: 'buy' | 'sell', stockId: string) => void;
}

export function TradingInterface({ balance, stocks, onTrade }: TradingInterfaceProps) {
  const [selectedStockId, setSelectedStockId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [message, setMessage] = useState<{text: string, type: 'success'|'error'} | null>(null);

  useEffect(() => {
    if (stocks.length > 0 && !selectedStockId) {
      setSelectedStockId(stocks[0].id);
    }
  }, [stocks, selectedStockId]);

  const selectedStock = stocks.find(s => s.id === selectedStockId) || stocks[0];

  const handleTrade = (type: 'buy' | 'sell') => {
    const tradeAmount = parseFloat(amount);
    if (isNaN(tradeAmount) || tradeAmount <= 0) {
      setMessage({ text: 'Veuillez entrer un montant valide', type: 'error' });
      return;
    }

    if (type === 'buy' && tradeAmount > balance) {
      setMessage({ text: 'Fonds insuffisants', type: 'error' });
      return;
    }

    onTrade(tradeAmount, type, selectedStock.id);
    setMessage({ 
      text: `Ordre de ${type === 'buy' ? 'Achat' : 'Vente'} exécuté pour ${tradeAmount} CR`, 
      type: 'success' 
    });
    setAmount('');
    
    setTimeout(() => setMessage(null), 3000);
  };

  if (!selectedStock) return null;

  const currentPrice = selectedStock.price;
  const previousPrice = selectedStock.history?.length > 1 
    ? selectedStock.history[selectedStock.history.length - 2].price 
    : currentPrice;
  const isUp = currentPrice >= previousPrice;

  return (
    <section className="py-8 px-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <select 
                className="bg-zinc-950 border border-zinc-800 text-white text-xl font-semibold rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none cursor-pointer pr-10 relative"
                style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%20stroke%3D%22%2371717a%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                value={selectedStock.id}
                onChange={(e) => setSelectedStockId(e.target.value)}
              >
                {stocks.map(stock => (
                  <option key={stock.id} value={stock.id}>{stock.name}</option>
                ))}
              </select>
              <div className="flex items-center gap-3 mt-4 px-1">
                <span className="text-4xl font-mono font-bold tracking-tight">{currentPrice.toFixed(2)} CR</span>
                <span className={`flex items-center text-sm font-medium px-2.5 py-1 rounded-md ${isUp ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                  {isUp ? <ArrowUpRight className="w-4 h-4 mr-1" /> : <ArrowDownRight className="w-4 h-4 mr-1" />}
                  {Math.abs(previousPrice ? ((currentPrice - previousPrice) / previousPrice) * 100 : 0).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={selectedStock.history || []} margin={{ top: 10, right: 0, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isUp ? '#10b981' : '#f43f5e'} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={isUp ? '#10b981' : '#f43f5e'} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="time" 
                  tickFormatter={(time) => new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} 
                  stroke="#52525b" 
                  fontSize={12} 
                  tickMargin={10} 
                  minTickGap={30} 
                />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#f4f4f5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: isUp ? '#10b981' : '#f43f5e', fontWeight: 600 }}
                  formatter={(value: number) => [`${value.toFixed(2)} CR`, 'Prix']}
                  labelFormatter={(label) => new Date(label).toLocaleTimeString()}
                  isAnimationActive={false}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={isUp ? '#10b981' : '#f43f5e'} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPrice)" 
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col shadow-xl">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2 text-emerald-500" />
            Passer un ordre
          </h3>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 mb-8">
            <div className="text-sm text-zinc-400 mb-1">Solde disponible</div>
            <div className="text-3xl font-mono font-semibold text-white">{balance.toLocaleString()} <span className="text-lg text-zinc-500">CR</span></div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-400 mb-3">
              Montant à investir
            </label>
            <div className="relative mb-6">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-4 text-2xl font-mono text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 font-mono text-xl">CR</span>
            </div>

            {message && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl text-sm font-medium mb-6 ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}
              >
                {message.text}
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-auto">
            <button 
              onClick={() => handleTrade('buy')}
              className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-4 rounded-xl transition-colors flex items-center justify-center text-lg"
            >
              BUY
            </button>
            <button 
              onClick={() => handleTrade('sell')}
              className="bg-rose-500 hover:bg-rose-600 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center text-lg"
            >
              SELL
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
