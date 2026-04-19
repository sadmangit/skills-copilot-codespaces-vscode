import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const TAX_RATE = 0.08;
const DELIVERY_FEE = 2.99;

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, total, itemCount } = useCart();
  const navigate = useNavigate();

  const tax = total * TAX_RATE;
  const orderTotal = total + DELIVERY_FEE + tax;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black bg-opacity-40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b bg-orange-500 text-white">
          <h2 className="text-xl font-bold">Your Cart ({itemCount})</h2>
          <button onClick={onClose} className="text-2xl hover:opacity-70 leading-none">×</button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
            <span className="text-6xl">🛒</span>
            <p className="text-lg font-medium">Your cart is empty</p>
            <p className="text-sm">Add items from a restaurant to get started</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map(({ menuItem, quantity }) => (
                <div key={menuItem.id} className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                  <img
                    src={menuItem.imageUrl}
                    alt={menuItem.name}
                    className="w-14 h-14 object-cover rounded"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{menuItem.name}</p>
                    <p className="text-orange-500 text-sm font-semibold">${menuItem.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                      className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 font-bold hover:bg-orange-200 flex items-center justify-center"
                    >−</button>
                    <span className="w-6 text-center text-sm font-medium">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                      className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 font-bold hover:bg-orange-200 flex items-center justify-center"
                    >+</button>
                    <button
                      onClick={() => removeItem(menuItem.id)}
                      className="w-7 h-7 rounded-full bg-red-100 text-red-500 hover:bg-red-200 flex items-center justify-center text-xs ml-1"
                    >✕</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm text-gray-600"><span>Delivery fee</span><span>${DELIVERY_FEE.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm text-gray-600"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>${orderTotal.toFixed(2)}</span></div>
              <button
                onClick={() => { onClose(); navigate('/checkout'); }}
                className="w-full bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition mt-2"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
