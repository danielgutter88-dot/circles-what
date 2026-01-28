import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, addDoc, increment, serverTimestamp, query, orderBy, where } from 'firebase/firestore';
import { db } from '../../firebase';
import toast from 'react-hot-toast';

export default function LoyaltyAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const snap = await getDocs(collection(db, 'users'));
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.pointsBalance || 0) - (a.pointsBalance || 0)));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserHistory(userId) {
    setLoadingHistory(true);
    try {
      const q = query(collection(db, 'pointsHistory'), where('userId', '==', userId), orderBy('timestamp', 'desc'));
      const snap = await getDocs(q);
      setHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  }

  function selectUser(user) {
    setSelectedUser(user);
    setAdjustAmount('');
    setAdjustReason('');
    fetchUserHistory(user.id);
  }

  async function handleAdjust() {
    const amount = parseInt(adjustAmount, 10);
    if (!amount || isNaN(amount)) {
      toast.error('Enter a valid point amount');
      return;
    }
    if (!adjustReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    // Prevent negative balance
    if (amount < 0 && Math.abs(amount) > (selectedUser.pointsBalance || 0)) {
      toast.error('Cannot reduce below zero');
      return;
    }

    try {
      const userRef = doc(db, 'users', selectedUser.id);
      const isPositive = amount > 0;
      await updateDoc(userRef, {
        pointsBalance: increment(amount),
        ...(isPositive ? { totalPointsEarned: increment(amount) } : { totalPointsRedeemed: increment(Math.abs(amount)) }),
      });
      await addDoc(collection(db, 'pointsHistory'), {
        userId: selectedUser.id,
        amount,
        type: isPositive ? 'admin-credit' : 'admin-debit',
        orderId: null,
        description: `Admin adjustment: ${adjustReason}`,
        timestamp: serverTimestamp(),
      });

      toast.success(`${isPositive ? 'Added' : 'Deducted'} ${Math.abs(amount)} points`);
      setAdjustAmount('');
      setAdjustReason('');
      fetchUsers();
      fetchUserHistory(selectedUser.id);
      setSelectedUser((prev) => prev ? { ...prev, pointsBalance: (prev.pointsBalance || 0) + amount } : null);
    } catch (err) {
      console.error(err);
      toast.error('Failed to adjust points');
    }
  }

  return (
    <div>
      <h1 className="section-title mb-8">Loyalty Points Management</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Users List */}
        <div>
          <h2 className="font-display text-xl font-bold mb-4">Customers</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : (
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {users.map((user) => (
                <div
                  key={user.id}
                  onClick={() => selectUser(user)}
                  className={`card p-4 cursor-pointer transition-all ${
                    selectedUser?.id === user.id ? 'ring-2 ring-pizza-red' : 'hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{user.displayName || user.email}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-pizza-gold">{user.pointsBalance || 0} pts</div>
                      <div className="text-xs text-gray-500">{user.orderCount || 0} orders</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Detail & Adjustment */}
        <div>
          {selectedUser ? (
            <>
              <h2 className="font-display text-xl font-bold mb-4">{selectedUser.displayName || selectedUser.email}</h2>

              {/* Summary */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="card p-3 text-center bg-yellow-50">
                  <div className="font-bold text-pizza-gold">{selectedUser.pointsBalance || 0}</div>
                  <div className="text-xs text-gray-500">Balance</div>
                </div>
                <div className="card p-3 text-center">
                  <div className="font-bold text-green-600">{selectedUser.totalPointsEarned || 0}</div>
                  <div className="text-xs text-gray-500">Earned</div>
                </div>
                <div className="card p-3 text-center">
                  <div className="font-bold text-red-600">{selectedUser.totalPointsRedeemed || 0}</div>
                  <div className="text-xs text-gray-500">Redeemed</div>
                </div>
              </div>

              {/* Adjust Points */}
              <div className="card p-4 mb-6 border-2 border-pizza-gold/20">
                <h3 className="font-semibold mb-3">Manual Adjustment</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Points (+ to add, - to deduct)</label>
                    <input
                      type="number"
                      className="input-field"
                      value={adjustAmount}
                      onChange={(e) => setAdjustAmount(e.target.value)}
                      placeholder="e.g. 50 or -25"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Reason</label>
                    <input
                      className="input-field"
                      value={adjustReason}
                      onChange={(e) => setAdjustReason(e.target.value)}
                      placeholder="Reason for adjustment"
                    />
                  </div>
                  <button onClick={handleAdjust} className="btn-gold w-full">Apply Adjustment</button>
                </div>
              </div>

              {/* History */}
              <div className="card p-4">
                <h3 className="font-semibold mb-3">Points History</h3>
                {loadingHistory ? (
                  <div className="text-center py-4 text-gray-500">Loading...</div>
                ) : history.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">No history</div>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {history.map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center text-sm py-1.5 border-b border-gray-50">
                        <div>
                          <p className="font-medium">{entry.description}</p>
                          <p className="text-xs text-gray-400">
                            {entry.timestamp?.toDate?.()?.toLocaleString() || '—'}
                          </p>
                        </div>
                        <span className={`font-bold ${entry.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {entry.amount > 0 ? '+' : ''}{entry.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card p-12 text-center text-gray-500">
              <div className="text-4xl mb-3">⭐</div>
              <p>Select a customer to manage their loyalty points</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
