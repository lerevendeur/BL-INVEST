import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Activity } from 'lucide-react';

interface ActivityFeedProps {
  trades: any[];
}

export function ActivityFeed({ trades }: ActivityFeedProps) {
  return (
    <section className="py-8 px-6 max-w-7xl mx-auto">
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
          <Activity className="w-5 h-5 mr-2 text-emerald-500" />
          Activité en direct
        </h3>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
          {trades.length === 0 ? (
            <p className="text-zinc-500 text-sm">Aucune activité récente.</p>
          ) : (
            trades.map((trade) => (
              <motion.div 
                key={trade.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between bg-zinc-950/50 border border-zinc-800/50 p-4 rounded-xl"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${trade.type === 'buy' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {trade.type === 'buy' ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownRight className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="font-medium text-zinc-200 text-lg">
                      <span className="text-white font-bold">{trade.username}</span> a {trade.type === 'buy' ? 'acheté' : 'vendu'}
                    </p>
                    <p className="text-sm text-zinc-400 font-mono">{trade.stockName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-mono font-bold text-lg ${trade.type === 'buy' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {trade.type === 'buy' ? '+' : '-'}{trade.amountCR.toLocaleString()} CR
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(trade.time).toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
