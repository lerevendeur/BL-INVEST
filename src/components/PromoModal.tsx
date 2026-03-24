import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { Gift, X } from 'lucide-react';
import { socket } from '../socket';

interface PromoModalProps {
  username: string;
  onClose: (user?: any) => void;
}

export function PromoModal({ username, onClose }: PromoModalProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Veuillez entrer un code promo');
      return;
    }

    socket.emit('applyPromo', { username, code }, (res: any) => {
      if (res.error) {
        setError(res.error);
      } else {
        onClose(res.user);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md relative shadow-2xl"
      >
        <button 
          onClick={() => onClose()} 
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center mb-6">
          <Gift className="w-6 h-6" />
        </div>
        
        <h2 className="text-2xl font-semibold mb-2">Bienvenue {username} !</h2>
        <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
          Entrez votre code promo d'invitation pour recevoir vos crédits de bienvenue et commencer à investir.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={code}
              onChange={(e) => { setCode(e.target.value); setError(''); }}
              placeholder="Ex: lesbouledemarin"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            />
            {error && <p className="text-rose-500 text-sm mt-2">{error}</p>}
          </div>
          
          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-3 rounded-xl transition-colors"
          >
            Activer mon code
          </button>
          
          <button
            type="button"
            onClick={() => onClose()}
            className="w-full text-zinc-500 hover:text-zinc-300 text-sm font-medium py-2 transition-colors"
          >
            Continuer sans code
          </button>
        </form>
      </motion.div>
    </div>
  );
}
