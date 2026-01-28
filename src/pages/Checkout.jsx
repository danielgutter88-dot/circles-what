import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useLoyalty } from '../contexts/LoyaltyContext';
import toast from 'react-hot-toast';

const TAX_RATE = 0.08;

export default function Checkout() {
  const { currentUser, userProfile } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { pointsBalance, redeemPoints, maxRedeemable, awardPoints } = useLoyalty();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState('pickup');
  const [name, setName] = useState(currentUser?.displayName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [isRush, setIsRush] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [loading, setLoading] = useState(false);

  const maxPoints = maxRedeemable();
  const discount = pointsToRedeem > 0 ? (pointsToRedeem / 10) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const tax = discountedSubtotal * TAX_RATE;
  const deliveryFee = orderType === 'delivery' ? 4.99 : 0;
  const total = discountedSubtotal + tax + deliveryFee;
  const pointsToEarn = Math.floor(total);

  function handlePointsChange(val) {
    const pts = Math.min(Math.max(0, Math.floor(val / 100) * 100), maxPoints);
    // Don't allow discount to exceed subtotal
    const maxBySubtotal = Math.floor(subtotal / 10) * 100;
    setPointsToRedeem(Math.min(pts, maxBySubtotal));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!currentUser) {
      toast.error('Please sign in to place an order');
      navigate('/login');
      return;
    }
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (!name || !phone) {
      toast.error('Please fill in your name and phone number');
      return;
    }
    if (orderType === 'delivery' && !address) {
      toast.error('Please enter a delivery address');
      return;
    }

    setLoading(true);
    try {
      // Redeem points if applicable
      if (pointsToRedeem > 0) {
        const result = await redeemPoints(pointsToRedeem, null);
        if (!result.success) {
          toast.error(result.error);
          setLoading(false);
          return;
        }
      }

      const orderData = {
        userId: currentUser.uid,
        customer: {
          name,
          email: currentUser.email,
          phone,
        },
        items: items.map((item) => ({
          pizzaId: item.pizzaId,
          name: item.name,
          size: item.size,
          crust: item.crust,
          toppings: item.toppings,
          extraToppings: item.extraToppings,
          specialInstructions: item.specialInstructions,
          quantity: item.quantity,
          price: item.price,
          lineTotal: item.price * item.quantity,
        })),
        orderType,
        deliveryAddress: orderType === 'delivery' ? address : null,
        specialInstructions: instructions,
        isRush,
        subtotal,
        pointsRedeemed: pointsToRedeem,
        discount,
        tax,
        deliveryFee,
        total,
        pointsEarned: pointsToEarn,
        status: 'received',
        printJobId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);

      // Award points
      const isFirstOrder = (userProfile?.orderCount || 0) === 0;
      const bonusPoints = isFirstOrder ? 50 : 0;
      const totalPointsEarned = pointsToEarn + bonusPoints;

      if (totalPointsEarned > 0) {
        const desc = isFirstOrder
          ? `Earned ${pointsToEarn} pts + 50 bonus pts (first order!)`
          : `Earned ${pointsToEarn} points for order`;
        await awardPoints(totalPointsEarned, orderRef.id, desc);
      }

      // Update user order count
      await updateDoc(doc(db, 'users', currentUser.uid), {
        orderCount: increment(1),
      });

      clearCart();
      toast.success(
        isFirstOrder
          ? `Order placed! You earned ${totalPointsEarned} points (including 50 bonus)!`
          : `Order placed! You earned ${pointsToEarn} points!`
      );
      navigate(`/order/${orderRef.id}`);
    } catch (err) {
      console.error('Order failed:', err);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="section-title mb-4">Cart is Empty</h1>
        <p className="text-gray-600 mb-6">Add some pizzas before checking out!</p>
        <button onClick={() => navigate('/menu')} className="btn-primary">
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="section-title mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid md:grid-cols-5 gap-8">
        {/* Left column - Order details */}
        <div className="md:col-span-3 space-y-6">
          {/* Order Type */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold mb-4">Order Type</h3>
            <div className="flex gap-3">
              {['pickup', 'delivery'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  className={`flex-1 py-3 rounded-lg border-2 font-medium capitalize transition-all ${
                    orderType === type
                      ? 'border-pizza-red bg-pizza-red/5 text-pizza-red'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {type === 'pickup' ? '🏪 Pickup' : '🚗 Delivery'}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div className="card p-6">
            <h3 className="font-display text-lg font-bold mb-4">Contact Info</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  className="input-field"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 123-4567"
                  required
                />
              </div>
              {orderType === 'delivery' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
                  <textarea
                    className="input-field h-20 resize-none"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, City, ZIP"
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Special Instructions (optional)
                </label>
                <textarea
                  className="input-field h-20 resize-none"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g., Ring doorbell, gate code, etc."
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRush}
                  onChange={(e) => setIsRush(e.target.checked)}
                  className="w-4 h-4 text-pizza-red rounded"
                />
                <span className="font-medium text-pizza-red">RUSH ORDER — Need it fast!</span>
              </label>
            </div>
          </div>

          {/* Loyalty Points */}
          {currentUser && maxPoints > 0 && (
            <div className="card p-6 bg-gradient-to-br from-pizza-gold/5 to-yellow-50 border border-pizza-gold/20">
              <h3 className="font-display text-lg font-bold mb-2">
                Redeem Loyalty Points
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                You have <strong className="text-pizza-gold">{pointsBalance} points</strong> available.
                100 points = $10 off.
              </p>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max={maxPoints}
                  step="100"
                  value={pointsToRedeem}
                  onChange={(e) => handlePointsChange(Number(e.target.value))}
                  className="flex-1"
                />
                <div className="text-right min-w-[100px]">
                  <div className="font-bold text-pizza-gold">{pointsToRedeem} pts</div>
                  <div className="text-sm text-green-600">-${discount.toFixed(2)}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right column - Summary */}
        <div className="md:col-span-2">
          <div className="card p-6 sticky top-24">
            <h3 className="font-display text-lg font-bold mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.cartId} className="flex justify-between text-sm">
                  <div>
                    <span className="font-medium">{item.name}</span>
                    <span className="text-gray-500"> x{item.quantity}</span>
                    <div className="text-xs text-gray-500 capitalize">{item.size}, {item.crust}</div>
                  </div>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Points Discount</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              {deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              {currentUser && (
                <div className="text-sm text-green-600 font-medium">
                  You'll earn {pointsToEarn} points with this order!
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-6 disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
            </button>

            {!currentUser && (
              <p className="text-center text-sm text-gray-500 mt-3">
                Please <a href="/login" className="text-pizza-red font-medium">sign in</a> to place an order
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
