import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-pizza-brown text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🍕</span>
              <span className="font-display text-xl font-bold">Pizza Fire Kitchen</span>
            </div>
            <p className="text-gray-400 text-sm">
              Handcrafted artisan pizzas baked in our wood-fired oven. Fresh ingredients, bold flavors.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <Link to="/" className="block hover:text-white transition-colors">Home</Link>
              <Link to="/menu" className="block hover:text-white transition-colors">Menu</Link>
              <Link to="/about" className="block hover:text-white transition-colors">About</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Account</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <Link to="/login" className="block hover:text-white transition-colors">Sign In</Link>
              <Link to="/signup" className="block hover:text-white transition-colors">Create Account</Link>
              <Link to="/orders" className="block hover:text-white transition-colors">Order History</Link>
              <Link to="/profile" className="block hover:text-white transition-colors">My Rewards</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <p>1234 Fire Lane</p>
              <p>Philadelphia, PA 19103</p>
              <p>(215) 555-FIRE</p>
              <p>hello@pizzafirekitchen.com</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Pizza Fire Kitchen. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
