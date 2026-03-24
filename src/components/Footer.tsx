import { Wallet } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-16 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-md bg-emerald-500 flex items-center justify-center">
              <Wallet className="w-4 h-4 text-zinc-950" />
            </div>
            <span className="font-semibold tracking-tight">BL<span className="text-emerald-500">Invest</span></span>
          </div>
          <p className="text-zinc-500 text-sm leading-relaxed">
            La plateforme d'investissement nouvelle génération pour construire votre patrimoine en toute simplicité.
          </p>
        </div>
        
        <div>
          <h4 className="font-medium mb-4">Produits</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Actions</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Crypto-monnaies</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Immobilier (SCPI)</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Fonds Indiciels (ETF)</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-medium mb-4">Entreprise</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-emerald-400 transition-colors">À propos</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Carrières</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Presse</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Contact</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-medium mb-4">Légal</h4>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Conditions d'utilisation</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Politique de confidentialité</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Mentions légales</a></li>
            <li><a href="#" className="hover:text-emerald-400 transition-colors">Avertissement sur les risques</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto pt-8 border-t border-zinc-900 text-center text-xs text-zinc-600">
        <p className="mb-2">
          L'investissement comporte des risques de perte en capital. Les performances passées ne préjugent pas des performances futures.
        </p>
        <p>
          &copy; {new Date().getFullYear()} BL Invest. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
