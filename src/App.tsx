/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MarketTicker } from './components/MarketTicker';
import { TradingInterface } from './components/TradingInterface';
import { ActivityFeed } from './components/ActivityFeed';
import { Products } from './components/Products';
import { DinoGame } from './components/DinoGame';
import { Footer } from './components/Footer';
import { PromoModal } from './components/PromoModal';
import { Login } from './components/Login';
import { socket } from './socket';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [showPromo, setShowPromo] = useState(false);
  const [stocks, setStocks] = useState<any[]>([]);
  const [recentTrades, setRecentTrades] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [currentTab, setCurrentTab] = useState<'trading' | 'produits' | 'tarifs'>('trading');

  useEffect(() => {
    socket.on('stocksUpdated', (updatedStocks) => {
      setStocks(updatedStocks);
    });
    socket.on('tradesUpdated', (trades) => {
      setRecentTrades(trades);
    });
    socket.on('leaderboardUpdated', (lb) => {
      setLeaderboard(lb);
    });

    return () => {
      socket.off('stocksUpdated');
      socket.off('tradesUpdated');
      socket.off('leaderboardUpdated');
    };
  }, []);

  const handleLogin = (username: string) => {
    socket.emit('login', username, (res: any) => {
      setUser(res.user);
      setStocks(res.stocks);
      setRecentTrades(res.recentTrades || []);
      setLeaderboard(res.leaderboard || []);
      if (!res.user.hasUsedPromo) {
        setShowPromo(true);
      }
    });
  };

  const handlePromoClose = (updatedUser?: any) => {
    if (updatedUser) {
      setUser(updatedUser);
    }
    setShowPromo(false);
  };

  const handleTrade = (amount: number, type: 'buy' | 'sell', stockId: string) => {
    socket.emit('trade', { username: user.username, stockId, amountCR: amount, type }, (res: any) => {
      if (res.success) {
        setUser(res.user);
      } else {
        alert(res.error);
      }
    });
  };

  const handleDinoReward = (updatedUser: any) => {
    setUser(updatedUser);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-emerald-500/30 flex flex-col">
      {showPromo && <PromoModal username={user.username} onClose={handlePromoClose} />}
      <Navbar balance={user.balance} currentTab={currentTab} onTabChange={setCurrentTab} />
      <div className="pt-16 flex-1">
        {currentTab === 'trading' && (
          <>
            <MarketTicker stocks={stocks} />
            <TradingInterface balance={user.balance} stocks={stocks} onTrade={handleTrade} />
            <ActivityFeed trades={recentTrades} />
          </>
        )}
        {currentTab === 'produits' && <Products />}
        {currentTab === 'tarifs' && <DinoGame username={user.username} onReward={handleDinoReward} leaderboard={leaderboard} />}
      </div>
      <Footer />
    </div>
  );
}
