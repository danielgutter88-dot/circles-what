import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import OrderStatusBadge from '../components/OrderStatusBadge';

export default function OrderHistory() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', currentUser.uid),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="section-title mb-8">Order History</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/3 mb-3" />
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="section-title mb-8">Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 card">
          <div className="text-6xl mb-4">📋</div>
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Your order history will appear here after your first order.</p>
          <Link to="/menu" className="btn-primary">Browse Menu</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order.id} to={`/order/${order.id}`} className="card p-6 block hover:shadow-lg transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-display font-bold text-lg">
                      Order #{order.id.slice(-6).toUpperCase()}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-gray-600">
                    {order.items?.map((i) => `${i.name} x${i.quantity}`).join(', ')}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.createdAt?.toDate?.()?.toLocaleString() || 'Recently'} ·{' '}
                    {order.orderType === 'delivery' ? 'Delivery' : 'Pickup'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">${order.total?.toFixed(2)}</div>
                  {order.pointsEarned > 0 && (
                    <div className="text-xs text-green-600">+{order.pointsEarned} pts earned</div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
