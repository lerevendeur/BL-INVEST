import { Wallet, Coins } from 'lucide-react';

interface NavbarProps {
  balance: number;
  currentTab: 'trading' | 'produits' | 'tarifs';
  onTabChange: (tab: 'trading' | 'produits' | 'tarifs') => void;
}

export function Navbar({ balance, currentTab, onTabChange }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onTabChange('trading')}>
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-zinc-950" />
          </div>
          <span className="font-semibold text-lg tracking-tight">BL<span className="text-emerald-500">Invest</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <button 
            onClick={() => onTabChange('trading')} 
            className={`transition-colors ${currentTab === 'trading' ? 'text-emerald-500' : 'hover:text-white'}`}
          >
            Trading
          </button>
          <button 
            onClick={() => onTabChange('produits')} 
            className={`transition-colors ${currentTab === 'produits' ? 'text-emerald-500' : 'hover:text-white'}`}
          >
            Produits
          </button>
          <button 
            onClick={() => onTabChange('tarifs')} 
            className={`transition-colors ${currentTab === 'tarifs' ? 'text-emerald-500' : 'hover:text-white'}`}
          >
            Tarifs
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl shadow-inner">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-mono font-medium text-zinc-100">{balance.toLocaleString()} CR</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
