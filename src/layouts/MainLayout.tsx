import { Outlet, Link } from 'react-router-dom';
import { Utensils, LayoutDashboard, Settings } from 'lucide-react';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans flex flex-col">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <Utensils className="h-8 w-8 text-amber-600" />
              <Link to="/" className="text-2xl font-serif font-bold tracking-tight text-stone-900">
                Millenium_FOOD
              </Link>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-stone-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors">
                Accueil
              </Link>
              <Link to="/menu" className="text-stone-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors">
                Menu
              </Link>
              <Link to="/reservation" className="text-stone-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors">
                Réservation
              </Link>
              <Link to="/restaurateur" className="text-stone-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors flex items-center gap-1">
                <LayoutDashboard className="h-4 w-4" />
                Staff
              </Link>
              <Link to="/admin" className="text-stone-600 hover:text-amber-600 px-3 py-2 text-sm font-medium transition-colors flex items-center gap-1">
                <Settings className="h-4 w-4" />
                Admin
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full">
        <Outlet />
      </main>

      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-serif font-bold mb-4">Millenium_FOOD</h3>
            <p className="text-sm">L'authenticité de l'Éburnie, le prestige du goût. Abidjan & Bassam.</p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Horaires</h4>
            <p className="text-sm">Lundi - Dimanche</p>
            <p className="text-sm">10:00 - 22:00</p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Contact</h4>
            <p className="text-sm">Abidjan, Côte d'Ivoire</p>
            <p className="text-sm">+225 00 00 00 00</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
