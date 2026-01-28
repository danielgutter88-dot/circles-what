import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { currentUser, isAdmin, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await logout();
      toast.success('Signed out');
      navigate('/');
    } catch {
      toast.error('Failed to sign out');
    }
  }

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🍕</span>
            <span className="font-display text-xl font-bold text-pizza-red">
              Pizza Fire <span className="text-pizza-brown">Kitchen</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-pizza-red font-medium transition-colors">Home</Link>
            <Link to="/menu" className="text-gray-700 hover:text-pizza-red font-medium transition-colors">Menu</Link>
            <Link to="/about" className="text-gray-700 hover:text-pizza-red font-medium transition-colors">About</Link>

            {currentUser ? (
              <>
                <Link to="/orders" className="text-gray-700 hover:text-pizza-red font-medium transition-colors">Orders</Link>
                <Link to="/profile" className="text-gray-700 hover:text-pizza-red font-medium transition-colors">Profile</Link>
                {isAdmin && (
                  <Link to="/admin" className="text-pizza-gold hover:text-yellow-600 font-medium transition-colors">Admin</Link>
                )}
                <button onClick={handleLogout} className="text-gray-500 hover:text-gray-700 text-sm">
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">Sign In</Link>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsOpen(true)}
              className="relative p-2 text-gray-700 hover:text-pizza-red transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-pizza-red text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile: Cart + Hamburger */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={() => setIsOpen(true)}
              className="relative p-2 text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-pizza-red text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </button>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t">
            <div className="flex flex-col gap-2 pt-3">
              <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium">Home</Link>
              <Link to="/menu" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium">Menu</Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium">About</Link>
              {currentUser ? (
                <>
                  <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium">Orders</Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium">Profile</Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg hover:bg-gray-50 font-medium text-pizza-gold">Admin</Link>
                  )}
                  <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="text-left py-2 px-3 rounded-lg hover:bg-gray-50 text-gray-500">Sign Out</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 px-3 rounded-lg bg-pizza-red text-white text-center font-medium">Sign In</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
