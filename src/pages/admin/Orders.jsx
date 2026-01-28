import { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { sendToPrinter } from '../../utils/printNode';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import toast from 'react-hot-toast';

const STATUSES = ['all', 'received', 'preparing', 'ready', 'out-for-delivery', 'completed', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(orderId, newStatus) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      toast.success(`Order updated to ${newStatus}`);
      fetchOrders();
    } catch {
      toast.error('Failed to update status');
    }
  }

  async function handleReprint(order) {
    try {
      const result = await sendToPrinter(order);
      if (result.success) {
        toast.success('Sent to printer!');
      } else {
        toast.error(result.error || 'Print failed');
      }
    } catch {
      toast.error('Failed to send to printer');
    }
  }

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <h1 className="section-title">Orders</h1>
        <button onClick={fetchOrders} className="btn-secondary text-sm">Refresh</button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all ${
              filter === s ? 'bg-pizza-red text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === 'all' ? `All (${orders.length})` : `${s} (${orders.filter((o) => o.status === s).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 card text-gray-500">No orders found</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div key={order.id} className="card overflow-hidden">
              {/* Header */}
              <div
                className={`p-4 cursor-pointer hover:bg-gray-50 ${order.isRush ? 'border-l-4 border-red-500' : ''}`}
                onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {order.isRush && <span className="text-red-600 font-bold text-xs bg-red-50 px-2 py-0.5 rounded">RUSH</span>}
                    <span className="font-bold">#{order.id.slice(-6).toUpperCase()}</span>
                    <OrderStatusBadge status={order.status} />
                    <span className="text-sm text-gray-500">{order.customer?.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold">${order.total?.toFixed(2)}</span>
                    <span className="text-sm text-gray-500">
                      {order.createdAt?.toDate?.()?.toLocaleTimeString() || '—'}
                    </span>
                    <span className="text-gray-400">{expandedOrder === order.id ? '▲' : '▼'}</span>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedOrder === order.id && (
                <div className="px-4 pb-4 border-t bg-gray-50">
                  <div className="grid md:grid-cols-2 gap-6 py-4">
                    {/* Items */}
                    <div>
                      <h4 className="font-semibold mb-2">Items</h4>
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="text-sm py-1 border-b border-gray-100 last:border-0">
                          <span className="font-medium">{item.name}</span> x{item.quantity}
                          <div className="text-xs text-gray-500 capitalize">
                            {item.size} · {item.crust}
                            {item.extraToppings?.length > 0 && ` · +${item.extraToppings.join(', ')}`}
                          </div>
                          {item.specialInstructions && (
                            <div className="text-xs text-pizza-red">Note: {item.specialInstructions}</div>
                          )}
                        </div>
                      ))}
                      {order.specialInstructions && (
                        <div className="mt-2 text-sm text-pizza-red">
                          <strong>Order notes:</strong> {order.specialInstructions}
                        </div>
                      )}
                    </div>

                    {/* Customer & Pricing */}
                    <div>
                      <h4 className="font-semibold mb-2">Customer</h4>
                      <div className="text-sm space-y-1">
                        <p>{order.customer?.name} · {order.customer?.phone}</p>
                        <p>{order.customer?.email}</p>
                        <p className="capitalize font-medium">{order.orderType}</p>
                        {order.deliveryAddress && <p className="text-gray-600">{order.deliveryAddress}</p>}
                      </div>

                      <h4 className="font-semibold mt-4 mb-2">Pricing</h4>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between"><span>Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
                        {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({order.pointsRedeemed} pts)</span><span>-${order.discount?.toFixed(2)}</span></div>}
                        <div className="flex justify-between"><span>Tax</span><span>${order.tax?.toFixed(2)}</span></div>
                        {order.deliveryFee > 0 && <div className="flex justify-between"><span>Delivery</span><span>${order.deliveryFee?.toFixed(2)}</span></div>}
                        <div className="flex justify-between font-bold border-t pt-1"><span>Total</span><span>${order.total?.toFixed(2)}</span></div>
                        {order.pointsEarned > 0 && <div className="text-green-600 text-xs">+{order.pointsEarned} pts awarded</div>}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t">
                    {['received', 'preparing', 'ready', 'out-for-delivery', 'completed'].map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus(order.id, s)}
                        disabled={order.status === s}
                        className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-all ${
                          order.status === s
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-white border border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                    <button onClick={() => handleReprint(order)} className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 ml-auto">
                      🖨️ Print
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
