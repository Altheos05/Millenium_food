import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Order } from '../types';
import { socket } from '../services/socket';
import { CheckCircle2, Clock, Package, Truck, XCircle } from 'lucide-react';

export default function RestaurateurDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();

    socket.on('new_order', (order: Order) => {
      setOrders((prev) => [order, ...prev]);
      // Play sound alert
      const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audio.play().catch(console.error);
    });

    socket.on('order_status_update', (updatedOrder: Order) => {
      setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    });

    return () => {
      socket.off('new_order');
      socket.off('order_status_update');
    };
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'En attente': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Acceptée': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'En préparation': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'En livraison': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Livrée': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Annulée': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-stone-100 text-stone-800 border-stone-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'En attente': return <Clock className="w-4 h-4" />;
      case 'Acceptée': return <CheckCircle2 className="w-4 h-4" />;
      case 'En préparation': return <Package className="w-4 h-4" />;
      case 'En livraison': return <Truck className="w-4 h-4" />;
      case 'Livrée': return <CheckCircle2 className="w-4 h-4" />;
      case 'Annulée': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold text-stone-900 mb-2">Dashboard Restaurateur</h1>
          <p className="text-stone-600">Gestion des commandes en temps réel</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 text-center min-w-[120px]">
            <p className="text-sm text-stone-500 font-medium mb-1">Total</p>
            <p className="text-3xl font-bold text-stone-900">{orders.length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 text-center min-w-[120px]">
            <p className="text-sm text-stone-500 font-medium mb-1">En attente</p>
            <p className="text-3xl font-bold text-amber-600">
              {orders.filter((o) => o.status === 'En attente').length}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-stone-400 animate-pulse">Chargement des commandes...</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 flex flex-col md:flex-row items-center justify-between gap-6"
            >
              <div className="flex items-center gap-6 flex-1">
                <div className="flex flex-col items-center justify-center bg-stone-50 w-16 h-16 rounded-xl border border-stone-200">
                  <span className="text-xs text-stone-400 font-mono uppercase">Cmd</span>
                  <span className="text-lg font-bold text-stone-900">#{order.id}</span>
                </div>
                
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${getStatusColor(order.status)}`}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                    <span className="text-sm text-stone-400 font-mono">
                      {new Date(order.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-stone-900 font-medium">{order.delivery_address || 'Sur place'}</p>
                  <p className="text-stone-500 text-sm mt-1">{order.total_price.toLocaleString('fr-FR')} FCFA</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-end">
                {order.status === 'En attente' && (
                  <>
                    <button
                      onClick={() => updateStatus(order.id, 'Acceptée')}
                      className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      Accepter
                    </button>
                    <button
                      onClick={() => updateStatus(order.id, 'Annulée')}
                      className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg text-sm font-medium transition-colors"
                    >
                      Refuser
                    </button>
                  </>
                )}
                {order.status === 'Acceptée' && (
                  <button
                    onClick={() => updateStatus(order.id, 'En préparation')}
                    className="px-4 py-2 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-sm font-medium transition-colors"
                  >
                    Préparer
                  </button>
                )}
                {order.status === 'En préparation' && (
                  <button
                    onClick={() => updateStatus(order.id, 'En livraison')}
                    className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-sm font-medium transition-colors"
                  >
                    Expédier
                  </button>
                )}
                {order.status === 'En livraison' && (
                  <button
                    onClick={() => updateStatus(order.id, 'Livrée')}
                    className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors"
                  >
                    Marquer Livrée
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {orders.length === 0 && (
            <div className="text-center py-20 text-stone-400">Aucune commande pour le moment.</div>
          )}
        </div>
      )}
    </div>
  );
}
