import { motion } from 'motion/react';
import { Package, Info } from 'lucide-react';

const products = [
  { id: 'laiterie', name: 'LAITERIE DE NATH', desc: 'Production laitière de haute qualité. Le lait le plus pur de la région, pour des profits crémeux.' },
  { id: 'boule', name: 'BOULE À MARIE', desc: 'La fameuse boule à facettes (ou de pétanque ?). Un investissement qui roule et qui brille de mille feux.' },
  { id: 'parfum', name: 'PARFUM D\'EMELINE', desc: 'Fragrance envoûtante et mystérieuse. Le luxe à portée de nez, pour des marges parfumées.' },
  { id: 'crop', name: 'CROP TOP LUCILE', desc: 'La mode estivale par excellence. Un vêtement court pour des profits longs sur le marché du textile.' },
  { id: 'crepe', name: 'CRÊPE AU CACA D\'ESTELLE', desc: 'Une spécialité culinaire... audacieuse. Pour les investisseurs qui ont l\'estomac bien accroché.' },
];

export function Products() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center gap-3 mb-8">
        <Package className="w-8 h-8 text-emerald-500" />
        <h2 className="text-3xl font-bold tracking-tight">Nos Produits</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl hover:border-emerald-500/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-bold text-zinc-100">{product.name}</h3>
              <Info className="w-5 h-5 text-zinc-500" />
            </div>
            <p className="text-zinc-400 leading-relaxed">
              {product.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
