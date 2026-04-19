import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchRestaurant, fetchMenu } from '../api';
import { Restaurant, MenuItem } from '../types';
import { useCart } from '../context/CartContext';

export default function RestaurantDetail() {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const { addItem, updateQuantity, items } = useCart();

  useEffect(() => {
    if (!id) return;
    Promise.all([fetchRestaurant(Number(id)), fetchMenu(Number(id))])
      .then(([rest, menuItems]) => {
        setRestaurant(rest);
        setMenu(menuItems);
        const cats = [...new Set(menuItems.map(m => m.category))];
        if (cats.length > 0) setActiveCategory(cats[0]);
      })
      .catch(() => setError('Failed to load restaurant details.'))
      .finally(() => setLoading(false));
  }, [id]);

  const getQuantityInCart = (menuItemId: number) => {
    return items.find(i => i.menuItem.id === menuItemId)?.quantity ?? 0;
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
    </div>
  );

  if (error || !restaurant) return (
    <div className="max-w-2xl mx-auto mt-16 p-6 bg-red-50 rounded-xl text-center">
      <p className="text-red-600 font-medium">{error || 'Restaurant not found'}</p>
      <Link to="/" className="text-orange-500 mt-4 block hover:underline">← Back to restaurants</Link>
    </div>
  );

  const categories = [...new Set(menu.map(m => m.category))];
  const filteredMenu = menu.filter(m => m.category === activeCategory);

  return (
    <div>
      {/* Hero */}
      <div className="relative h-56 md:h-72 bg-orange-100 overflow-hidden flex items-center justify-center">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 text-white">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>
          <p className="text-gray-200">{restaurant.cuisine} • {restaurant.address}</p>
          <div className="flex items-center gap-3 mt-2 text-sm">
            <span>⭐ {restaurant.rating}</span>
            <span>⏱ {restaurant.deliveryTime} min</span>
            <span>🚚 ${restaurant.deliveryFee.toFixed(2)} delivery</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <Link to="/" className="text-orange-500 text-sm hover:underline mb-4 block">← All Restaurants</Link>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                activeCategory === cat
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-600 border hover:border-orange-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMenu.map(item => {
            const qty = getQuantityInCart(item.id);
            return (
              <div key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm flex gap-3 p-3 hover:shadow-md transition">
                <div className="w-24 h-24 flex-shrink-0 bg-orange-50 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      if (target.parentElement) target.parentElement.textContent = '🍽️';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-orange-500">${item.price.toFixed(2)}</span>
                    {qty === 0 ? (
                      <button
                        onClick={() => addItem(item, Number(id!))}
                        className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium hover:bg-orange-600 transition"
                      >
                        + Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, qty + 1)}
                          className="w-7 h-7 rounded-full bg-orange-500 text-white font-bold flex items-center justify-center hover:bg-orange-600"
                        >+</button>
                        <span className="w-6 text-center font-medium text-sm">{qty}</span>
                        <button
                          onClick={() => updateQuantity(item.id, qty - 1)}
                          className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center hover:bg-orange-200"
                        >−</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
