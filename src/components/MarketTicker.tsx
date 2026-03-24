import { TrendingDown, TrendingUp } from 'lucide-react';

interface MarketTickerProps {
  stocks: any[];
}

export function MarketTicker({ stocks }: MarketTickerProps) {
  // Calculate change based on history if available
  const getChange = (stock: any) => {
    if (!stock.history || stock.history.length < 2) return 0;
    const current = stock.price;
    const previous = stock.history[stock.history.length - 2].price;
    return ((current - previous) / previous) * 100;
  };

  return (
    <div className="w-full bg-zinc-950 border-b border-zinc-900 overflow-hidden py-3">
      <div className="flex animate-marquee whitespace-nowrap">
        {/* Triple the array for seamless infinite scroll effect on wide screens */}
        {[...stocks, ...stocks, ...stocks].map((stock, i) => {
          const change = getChange(stock);
          return (
            <div key={`${stock.id}-${i}`} className="flex items-center space-x-2 mx-6">
              <span className="text-zinc-400 font-mono text-sm">{stock.name}</span>
              <span className="text-zinc-100 font-mono text-sm">
                ${stock.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className={`flex items-center text-xs font-medium ${change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {change >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                {Math.abs(change).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
