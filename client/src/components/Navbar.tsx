import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useState } from 'react';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const { itemCount } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <nav className="bg-orange-500 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold tracking-tight flex items-center gap-2">
            🍔 FoodieExpress
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm hover:underline opacity-80">Admin</Link>
            <button
              onClick={() => setCartOpen(true)}
              className="relative bg-white text-orange-500 px-4 py-2 rounded-full font-semibold text-sm hover:bg-orange-50 transition"
            >
              🛒 Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
