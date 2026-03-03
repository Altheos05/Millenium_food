import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TableRestaurant } from '../types';
import { socket } from '../services/socket';
import { Calendar, Clock, Users } from 'lucide-react';

export default function Reservation() {
  const [tables, setTables] = useState<TableRestaurant[]>([]);
  const [selectedTable, setSelectedTable] = useState<TableRestaurant | null>(null);
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTables();

    socket.on('table_status_update', (update: { table_id: number; status: string }) => {
      setTables((prev) =>
        prev.map((t) => (t.id === update.table_id ? { ...t, status: update.status as any } : t))
      );
    });

    return () => {
      socket.off('table_status_update');
    };
  }, []);

  const fetchTables = async () => {
    try {
      const response = await fetch('/api/tables');
      const data = await response.json();
      setTables(data);
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReservation = async () => {
    if (!selectedTable || !date || !time) {
      alert('Veuillez sélectionner une table, une date et une heure.');
      return;
    }

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1, // Mock user ID for now
          table_id: selectedTable.id,
          reservation_date: date,
          time_slot: time,
        }),
      });

      if (response.ok) {
        alert('Réservation confirmée !');
        setSelectedTable(null);
      } else {
        const data = await response.json();
        alert(data.error || 'Erreur lors de la réservation.');
      }
    } catch (error) {
      console.error('Reservation failed:', error);
      alert('Erreur lors de la réservation.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-serif font-bold text-stone-900 mb-4">Réserver une Table</h1>
        <p className="text-lg text-stone-600">Choisissez votre emplacement idéal sur notre plan interactif.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Interactive Map */}
        <div className="lg:col-span-2 bg-stone-100 rounded-3xl p-8 relative h-[600px] border border-stone-200 shadow-inner overflow-hidden flex items-center justify-center">
          {loading ? (
            <div className="animate-pulse text-stone-400">Chargement du plan...</div>
          ) : (
            <div className="relative w-full h-full max-w-[800px] max-h-[600px] bg-white rounded-2xl shadow-sm border border-stone-200">
              <div className="absolute top-4 left-4 text-xs font-mono text-stone-400 uppercase tracking-widest">Entrée</div>
              <div className="absolute bottom-4 right-4 text-xs font-mono text-stone-400 uppercase tracking-widest">Cuisine</div>
              
              {tables.map((table) => (
                <motion.button
                  key={table.id}
                  whileHover={{ scale: table.status === 'Disponible' ? 1.05 : 1 }}
                  whileTap={{ scale: table.status === 'Disponible' ? 0.95 : 1 }}
                  onClick={() => table.status === 'Disponible' && setSelectedTable(table)}
                  className={`absolute flex flex-col items-center justify-center rounded-full shadow-md transition-colors ${
                    table.status === 'Disponible'
                      ? selectedTable?.id === table.id
                        ? 'bg-amber-500 text-white ring-4 ring-amber-200'
                        : 'bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer'
                      : 'bg-stone-300 text-stone-500 cursor-not-allowed'
                  }`}
                  style={{
                    left: `${table.pos_x}px`,
                    top: `${table.pos_y}px`,
                    width: `${table.capacity * 20 + 40}px`,
                    height: `${table.capacity * 20 + 40}px`,
                  }}
                  disabled={table.status !== 'Disponible'}
                >
                  <span className="font-bold text-lg">{table.table_number}</span>
                  <span className="text-xs opacity-80 flex items-center gap-1">
                    <Users className="w-3 h-3" /> {table.capacity}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Reservation Form */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-stone-100 h-fit sticky top-24">
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-6">Détails de réservation</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Table sélectionnée</label>
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex items-center justify-between">
                {selectedTable ? (
                  <>
                    <span className="font-bold text-lg text-amber-600">{selectedTable.table_number}</span>
                    <span className="text-sm text-stone-500 flex items-center gap-1">
                      <Users className="w-4 h-4" /> {selectedTable.capacity} pers. max
                    </span>
                  </>
                ) : (
                  <span className="text-stone-400 italic">Aucune table sélectionnée</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Heure
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
              >
                <option value="">Choisir une heure...</option>
                <option value="12:00">12:00</option>
                <option value="13:00">13:00</option>
                <option value="14:00">14:00</option>
                <option value="19:00">19:00</option>
                <option value="20:00">20:00</option>
                <option value="21:00">21:00</option>
              </select>
            </div>

            <button
              onClick={handleReservation}
              disabled={!selectedTable || !date || !time}
              className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-stone-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl transition-colors shadow-md mt-8"
            >
              Confirmer la réservation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
