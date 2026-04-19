import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchRestaurants } from '../api';
import { Restaurant } from '../types';

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRestaurants()
      .then(setRestaurants)
      .catch(() => setError('Failed to load restaurants. Make sure the server is running.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
    </div>
  );

  if (error) return (
    <div className="max-w-2xl mx-auto mt-16 p-6 bg-red-50 rounded-xl text-center">
      <p className="text-red-600 font-medium">{error}</p>
    </div>
  );

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Restaurants Near You</h1>
        <p className="text-gray-500 mt-1">Order from the best local restaurants</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants.map(r => (
          <Link key={r.id} to={`/restaurant/${r.id}`} className="group bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-100">
            <div className="relative h-48 overflow-hidden bg-orange-100 flex items-center justify-center">
              <img
                src={r.imageUrl}
                alt={r.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent && !parent.querySelector('.fallback-emoji')) {
                    const div = document.createElement('div');
                    div.className = 'fallback-emoji text-6xl flex items-center justify-center w-full h-full';
                    div.textContent = '🍽️';
                    parent.appendChild(div);
                  }
                }}
              />
            </div>
            <div className="p-4">
              <h2 className="text-lg font-bold text-gray-900">{r.name}</h2>
              <p className="text-sm text-gray-500 mb-2">{r.cuisine}</p>
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">{r.description}</p>
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-yellow-500 font-semibold">⭐ {r.rating}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">⏱ {r.deliveryTime} min</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-600">🚚 ${r.deliveryFee.toFixed(2)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
