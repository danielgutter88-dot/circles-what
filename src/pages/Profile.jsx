import { useAuth } from '../contexts/AuthContext';
import { useLoyalty } from '../contexts/LoyaltyContext';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { currentUser, userProfile } = useAuth();
  const { pointsBalance, totalEarned, totalRedeemed, pointsHistory, loadingPoints, calculateDiscount } = useLoyalty();

  const availableReward = calculateDiscount(pointsBalance);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="section-title mb-8">My Profile</h1>

      {/* User Info */}
      <div className="card p-6 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-pizza-red text-white flex items-center justify-center text-2xl font-bold">
            {(currentUser?.displayName || currentUser?.email || '?')[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold">{currentUser?.displayName || 'Pizza Lover'}</h2>
            <p className="text-gray-600">{currentUser?.email}</p>
            <p className="text-sm text-gray-500">
              Member since {userProfile?.createdAt?.toDate?.()?.toLocaleDateString() || 'recently'}
            </p>
          </div>
        </div>
      </div>

      {/* Loyalty Points */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6 text-center bg-gradient-to-br from-pizza-gold/10 to-yellow-50 border-2 border-pizza-gold/20">
          <div className="text-4xl font-bold text-pizza-gold">{pointsBalance}</div>
          <div className="text-sm text-gray-600 mt-1">Available Points</div>
          {availableReward > 0 && (
            <div className="mt-2 badge bg-green-100 text-green-700">
              ${availableReward.toFixed(2)} reward available
            </div>
          )}
        </div>
        <div className="card p-6 text-center">
          <div className="text-4xl font-bold text-pizza-green">{totalEarned}</div>
          <div className="text-sm text-gray-600 mt-1">Total Earned</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-4xl font-bold text-pizza-red">{totalRedeemed}</div>
          <div className="text-sm text-gray-600 mt-1">Total Redeemed</div>
        </div>
      </div>

      {/* Rewards Info */}
      <div className="card p-6 mb-8">
        <h3 className="font-display text-xl font-bold mb-4">How Rewards Work</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🍕</span>
            <div>
              <p className="font-semibold">Earn Points</p>
              <p className="text-sm text-gray-600">1 point for every $1 spent</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎁</span>
            <div>
              <p className="font-semibold">Redeem Rewards</p>
              <p className="text-sm text-gray-600">100 points = $10 off</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl">⭐</span>
            <div>
              <p className="font-semibold">First Order Bonus</p>
              <p className="text-sm text-gray-600">50 bonus points on your first order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Points History */}
      <div className="card p-6 mb-8">
        <h3 className="font-display text-xl font-bold mb-4">Points History</h3>
        {loadingPoints ? (
          <div className="text-center py-8 text-gray-500">Loading history...</div>
        ) : pointsHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No points history yet.</p>
            <Link to="/menu" className="text-pizza-red font-medium hover:underline mt-2 inline-block">
              Place your first order to start earning!
            </Link>
          </div>
        ) : (
          <div className="divide-y">
            {pointsHistory.map((entry) => (
              <div key={entry.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-medium">{entry.description}</p>
                  <p className="text-sm text-gray-500">
                    {entry.timestamp?.toDate?.()?.toLocaleDateString() || 'Recent'}
                  </p>
                </div>
                <span
                  className={`font-bold ${
                    entry.type === 'earned' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {entry.type === 'earned' ? '+' : ''}{entry.amount} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-4">
        <Link to="/orders" className="btn-secondary">
          Order History
        </Link>
        <Link to="/menu" className="btn-primary">
          Order Now
        </Link>
      </div>
    </div>
  );
}
