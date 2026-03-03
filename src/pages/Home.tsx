import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-stone-900">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="https://picsum.photos/seed/ivorycoastfood/1920/1080?blur=2"
            alt="Cuisine Ivoirienne"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-serif font-bold text-white mb-6 tracking-tight"
          >
            L'authenticité de l'Éburnie, le prestige du goût.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-stone-200 mb-10 max-w-2xl font-light"
          >
            Découvrez une expérience culinaire unique, mêlant tradition ivoirienne et raffinement moderne à Abidjan et Bassam.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to="/menu"
              className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full font-medium text-lg transition-colors flex items-center justify-center gap-2 shadow-lg"
            >
              Commander en ligne
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/reservation"
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-full font-medium text-lg transition-colors flex items-center justify-center shadow-lg"
            >
              Réserver une table
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Storytelling & Info */}
      <section className="py-24 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-serif font-bold text-stone-900 mb-6">Notre Histoire</h2>
              <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                Millenium_FOOD est né d'une passion pour les saveurs authentiques de la Côte d'Ivoire. Nous sélectionnons les meilleurs ingrédients locaux pour vous offrir des plats signatures qui racontent l'histoire de notre terroir, avec une touche de modernité.
              </p>
              <div className="grid grid-cols-2 gap-8 mt-12">
                <div className="flex flex-col gap-2">
                  <div className="h-12 w-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-2">
                    <Clock className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-stone-900">Horaires</h3>
                  <p className="text-stone-600 text-sm">Tous les jours<br/>10h00 - 22h00</p>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="h-12 w-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mb-2">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-stone-900">Localisation</h3>
                  <p className="text-stone-600 text-sm">Abidjan &<br/>Grand-Bassam</p>
                </div>
              </div>
            </div>
            <div className="relative h-[500px] rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://picsum.photos/seed/restaurantinterior/800/1000"
                alt="Intérieur du restaurant"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
