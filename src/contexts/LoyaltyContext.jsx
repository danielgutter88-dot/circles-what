import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
  increment,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './AuthContext';

const LoyaltyContext = createContext();

export function useLoyalty() {
  return useContext(LoyaltyContext);
}

export function LoyaltyProvider({ children }) {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [pointsHistory, setPointsHistory] = useState([]);
  const [loadingPoints, setLoadingPoints] = useState(false);

  const pointsBalance = userProfile?.pointsBalance || 0;
  const totalEarned = userProfile?.totalPointsEarned || 0;
  const totalRedeemed = userProfile?.totalPointsRedeemed || 0;

  const fetchPointsHistory = useCallback(async () => {
    if (!currentUser) return;
    setLoadingPoints(true);
    try {
      const q = query(
        collection(db, 'pointsHistory'),
        where('userId', '==', currentUser.uid),
        orderBy('timestamp', 'desc')
      );
      const snap = await getDocs(q);
      setPointsHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error('Failed to fetch points history:', err);
    } finally {
      setLoadingPoints(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchPointsHistory();
    } else {
      setPointsHistory([]);
    }
  }, [currentUser, fetchPointsHistory]);

  async function awardPoints(amount, orderId, description) {
    if (!currentUser || amount <= 0) return;
    const userRef = doc(db, 'users', currentUser.uid);
    await updateDoc(userRef, {
      pointsBalance: increment(amount),
      totalPointsEarned: increment(amount),
    });
    await addDoc(collection(db, 'pointsHistory'), {
      userId: currentUser.uid,
      amount,
      type: 'earned',
      orderId: orderId || null,
      description: description || `Earned ${amount} points`,
      timestamp: serverTimestamp(),
    });
    await refreshProfile();
    await fetchPointsHistory();
  }

  async function redeemPoints(amount, orderId) {
    if (!currentUser || amount <= 0) return { success: false, error: 'Invalid amount' };
    if (amount > pointsBalance) return { success: false, error: 'Insufficient points' };
    if (amount % 100 !== 0) return { success: false, error: 'Must redeem in multiples of 100' };

    const userRef = doc(db, 'users', currentUser.uid);
    // Re-check balance from Firestore to prevent race conditions
    const snap = await getDoc(userRef);
    const currentBalance = snap.data()?.pointsBalance || 0;
    if (amount > currentBalance) return { success: false, error: 'Insufficient points' };

    await updateDoc(userRef, {
      pointsBalance: increment(-amount),
      totalPointsRedeemed: increment(amount),
    });
    await addDoc(collection(db, 'pointsHistory'), {
      userId: currentUser.uid,
      amount: -amount,
      type: 'redeemed',
      orderId: orderId || null,
      description: `Redeemed ${amount} points for $${(amount / 10).toFixed(2)} discount`,
      timestamp: serverTimestamp(),
    });
    await refreshProfile();
    await fetchPointsHistory();
    return { success: true, discount: amount / 10 };
  }

  function calculateDiscount(points) {
    return Math.floor(points / 100) * 10;
  }

  function maxRedeemable() {
    return Math.floor(pointsBalance / 100) * 100;
  }

  const value = {
    pointsBalance,
    totalEarned,
    totalRedeemed,
    pointsHistory,
    loadingPoints,
    awardPoints,
    redeemPoints,
    calculateDiscount,
    maxRedeemable,
    fetchPointsHistory,
  };

  return (
    <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>
  );
}
