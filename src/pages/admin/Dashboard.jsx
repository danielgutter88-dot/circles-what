import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';

export default function Dashboard() {
  const [stats, setStats] = useState({ todayOrders: 0, todayRevenue: 0, totalCustomers: 0, pendingOrders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const todayTs = Timestamp.fromDate(startOfDay);

        const [ordersSnap, usersSnap, todaySnap] = await Promise.all([
          getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'))),
          getDocs(collection(db, 'users')),
          getDocs(query(collection(db, 'orders'), where('createdAt', '>=', todayTs), orderBy('createdAt', 'desc'))),
        ]);

        const allOrders = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const todayOrders = todaySnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const todayRevenue = todayOrders.reduce((sum, o) => sum + (o.total || 0), 0);
        const pendingOrders = allOrders.filter((o) => ['received', 'preparing'].includes(o.status)).length;

        setStats({
          todayOrders: todayOrders.length,
          todayRevenue,
          totalCustomers: usersSnap.size,
          pendingOrders,
        });
        setRecentOrders(allOrders.slice(0, 10));
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statusColor = {
    received: 'bg-blue-100 text-blue-700',
    preparing: 'bg-yellow-100 text-yellow-700',
    ready: 'bg-green-100 text-green-700',
    'out-for-delivery': 'bg-purple-100 text-purple-700',
    completed: 'bg-gray-100 text-gray-700',
  };

  return (
    <div>
      <h1 className="section-title mb-8">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Today's Orders", value: stats.todayOrders, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: "Today's Revenue", value: `$${stats.todayRevenue.toFixed(2)}`, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Pending Orders', value: stats.pendingOrders, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Total Customers', value: stats.totalCustomers, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat) => (
          <div key={stat.label} className={`card p-5 ${stat.bg}`}>
            <div className={`text-3xl font-bold ${stat.color}`}>{loading ? '—' : stat.value}</div>
            <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link to="/admin/orders" className="card p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl mb-1">📋</div>
          <span className="font-medium text-sm">All Orders</span>
        </Link>
        <Link to="/admin/menu" className="card p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl mb-1">🍕</div>
          <span className="font-medium text-sm">Manage Menu</span>
        </Link>
        <Link to="/admin/loyalty" className="card p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl mb-1">⭐</div>
          <span className="font-medium text-sm">Loyalty Points</span>
        </Link>
        <Link to="/admin/printer" className="card p-4 text-center hover:shadow-lg transition-shadow">
          <div className="text-2xl mb-1">🖨️</div>
          <span className="font-medium text-sm">Printer Config</span>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold">Recent Orders</h2>
          <Link to="/admin/orders" className="text-pizza-red text-sm font-medium hover:underline">
            View All
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : recentOrders.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No orders yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2 font-medium">Order</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Items</th>
                  <th className="pb-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 font-medium">
                      <Link to={`/admin/orders`} className="text-pizza-red hover:underline">
                        #{order.id.slice(-6).toUpperCase()}
                      </Link>
                    </td>
                    <td className="py-3">{order.customer?.name || '—'}</td>
                    <td className="py-3 text-gray-600">{order.items?.length || 0} items</td>
                    <td className="py-3 font-medium">${order.total?.toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`badge ${statusColor[order.status] || 'bg-gray-100 text-gray-700'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-xs">
                      {order.createdAt?.toDate?.()?.toLocaleTimeString() || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
