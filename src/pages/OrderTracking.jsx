import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import OrderStatusBadge from '../components/OrderStatusBadge';

const STEPS = [
  { key: 'received', label: 'Order Received', icon: '📋' },
  { key: 'preparing', label: 'Preparing', icon: '👨‍🍳' },
  { key: 'ready', label: 'Ready', icon: '✅' },
  { key: 'out-for-delivery', label: 'Out for Delivery', icon: '🚗' },
  { key: 'completed', label: 'Completed', icon: '🎉' },
];

export default function OrderTracking() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) return;
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (snap) => {
      if (snap.exists()) {
        setOrder({ id: snap.id, ...snap.data() });
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="card p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
          <div className="h-4 bg-gray-200 rounded w-full mb-4" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">❓</div>
        <h1 className="section-title mb-4">Order Not Found</h1>
        <p className="text-gray-600 mb-6">We couldn't find this order. Please check the order ID.</p>
        <Link to="/orders" className="btn-primary">View My Orders</Link>
      </div>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.key === order.status);
  const isDelivery = order.orderType === 'delivery';
  const filteredSteps = isDelivery ? STEPS : STEPS.filter((s) => s.key !== 'out-for-delivery');

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">
            Order #{order.id.slice(-6).toUpperCase()}
          </h1>
          <p className="text-gray-600 mt-1">
            {order.createdAt?.toDate?.()?.toLocaleString() || 'Recently'}
          </p>
        </div>
        <OrderStatusBadge status={order.status} large />
      </div>

      {order.isRush && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="font-bold text-red-700">RUSH ORDER</p>
            <p className="text-sm text-red-600">This order has been prioritized</p>
          </div>
        </div>
      )}

      {/* Progress Tracker */}
      <div className="card p-6 mb-6">
        <h3 className="font-display text-lg font-bold mb-6">Order Progress</h3>
        <div className="flex items-center justify-between">
          {filteredSteps.map((step, idx) => {
            const stepIdx = STEPS.findIndex((s) => s.key === step.key);
            const isActive = stepIdx <= currentStepIndex;
            const isCurrent = step.key === order.status;
            return (
              <div key={step.key} className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-lg mb-2 transition-all ${
                    isCurrent
                      ? 'bg-pizza-red text-white scale-110 shadow-lg'
                      : isActive
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {isActive && !isCurrent ? '✓' : step.icon}
                </div>
                <span className={`text-xs text-center font-medium ${isCurrent ? 'text-pizza-red' : isActive ? 'text-green-600' : 'text-gray-400'}`}>
                  {step.label}
                </span>
                {idx < filteredSteps.length - 1 && (
                  <div className="hidden" />
                )}
              </div>
            );
          })}
        </div>
        {/* Progress bar */}
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pizza-red to-green-500 rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(5, (currentStepIndex / (filteredSteps.length - 1)) * 100)}%`,
            }}
          />
        </div>
      </div>

      {/* Order Details */}
      <div className="card p-6 mb-6">
        <h3 className="font-display text-lg font-bold mb-4">Order Details</h3>
        <div className="space-y-3">
          {order.items?.map((item, idx) => (
            <div key={idx} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
              <div>
                <span className="font-medium">{item.name}</span>
                <span className="text-gray-500"> x{item.quantity}</span>
                <div className="text-xs text-gray-500 capitalize">
                  {item.size} · {item.crust}
                  {item.extraToppings?.length > 0 && ` · + ${item.extraToppings.join(', ')}`}
                </div>
                {item.specialInstructions && (
                  <div className="text-xs text-pizza-red mt-1">Note: {item.specialInstructions}</div>
                )}
              </div>
              <span className="font-medium">${item.lineTotal?.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t mt-4 pt-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>${order.subtotal?.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Points Discount ({order.pointsRedeemed} pts)</span>
              <span>-${order.discount?.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Tax</span>
            <span>${order.tax?.toFixed(2)}</span>
          </div>
          {order.deliveryFee > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Delivery</span>
              <span>${order.deliveryFee?.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold border-t pt-2">
            <span>Total</span>
            <span>${order.total?.toFixed(2)}</span>
          </div>
          {order.pointsEarned > 0 && (
            <div className="text-sm text-green-600 font-medium text-right">
              +{order.pointsEarned} loyalty points earned
            </div>
          )}
        </div>
      </div>

      {/* Customer Info */}
      <div className="card p-6">
        <h3 className="font-display text-lg font-bold mb-4">
          {isDelivery ? 'Delivery Info' : 'Pickup Info'}
        </h3>
        <div className="space-y-2 text-sm">
          <p><span className="text-gray-500">Name:</span> {order.customer?.name}</p>
          <p><span className="text-gray-500">Phone:</span> {order.customer?.phone}</p>
          {isDelivery && <p><span className="text-gray-500">Address:</span> {order.deliveryAddress}</p>}
          {order.specialInstructions && (
            <p><span className="text-gray-500">Instructions:</span> {order.specialInstructions}</p>
          )}
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <Link to="/orders" className="btn-secondary">All Orders</Link>
        <Link to="/menu" className="btn-primary">Order Again</Link>
      </div>
    </div>
  );
}
