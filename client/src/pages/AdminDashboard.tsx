import { useEffect, useState } from 'react';
import { fetchAdminOrders, updateOrderStatus, fetchRestaurants, fetchAdminMenu, createMenuItem, updateMenuItem, deleteMenuItem } from '../api';
import { Order, Restaurant, MenuItem } from '../types';

const STATUS_OPTIONS = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
const STATUS_COLORS: Record<string, string> = {
  PLACED: 'bg-blue-100 text-blue-700',
  PREPARING: 'bg-yellow-100 text-yellow-700',
  OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
};

interface MenuForm {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
}

const emptyMenuForm: MenuForm = { name: '', description: '', price: '', category: '', imageUrl: '' };

export default function AdminDashboard() {
  const [tab, setTab] = useState<'orders' | 'menu'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<number | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    Promise.all([fetchAdminOrders(), fetchRestaurants()])
      .then(([o, r]) => {
        setOrders(o);
        setRestaurants(r);
        if (r.length > 0) setSelectedRestaurant(r[0].id);
      })
      .catch(() => setError('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedRestaurant) {
      fetchAdminMenu(selectedRestaurant).then(setMenuItems);
    }
  }, [selectedRestaurant]);

  const handleStatusChange = async (orderId: number, status: string) => {
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
    } catch {
      alert('Failed to update order status');
    }
  };

  const handleMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestaurant) return;
    setFormLoading(true);
    try {
      if (editingItem) {
        const updated = await updateMenuItem(editingItem.id, {
          ...menuForm,
          price: Number(menuForm.price),
          available: editingItem.available,
        });
        setMenuItems(prev => prev.map(m => m.id === editingItem.id ? updated : m));
      } else {
        const created = await createMenuItem(selectedRestaurant, {
          ...menuForm,
          price: Number(menuForm.price),
        });
        setMenuItems(prev => [...prev, created]);
      }
      setMenuForm(emptyMenuForm);
      setShowMenuForm(false);
      setEditingItem(null);
    } catch {
      alert('Failed to save menu item');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await deleteMenuItem(id);
      setMenuItems(prev => prev.filter(m => m.id !== id));
    } catch {
      alert('Failed to delete menu item');
    }
  };

  const handleToggleAvailable = async (item: MenuItem) => {
    try {
      const updated = await updateMenuItem(item.id, {
        name: item.name,
        description: item.description,
        price: item.price,
        imageUrl: item.imageUrl,
        category: item.category,
        available: !item.available,
      });
      setMenuItems(prev => prev.map(m => m.id === item.id ? updated : m));
    } catch {
      alert('Failed to update item');
    }
  };

  const startEdit = (item: MenuItem) => {
    setEditingItem(item);
    setMenuForm({ name: item.name, description: item.description, price: String(item.price), category: item.category, imageUrl: item.imageUrl });
    setShowMenuForm(true);
  };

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
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('orders')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'orders' ? 'bg-orange-500 text-white' : 'bg-white border text-gray-600 hover:border-orange-300'}`}
          >
            📋 Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab('menu')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === 'menu' ? 'bg-orange-500 text-white' : 'bg-white border text-gray-600 hover:border-orange-300'}`}
          >
            🍽️ Menu Management
          </button>
        </div>
      </div>

      {tab === 'orders' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <p className="text-4xl mb-3">📋</p>
              <p className="font-medium">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Restaurant</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Items</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3">
                        <span className="text-sm font-mono font-semibold text-gray-700">{order.orderNumber}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                        <div className="text-xs text-gray-500">{order.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{order.restaurant.name}</td>
                      <td className="px-4 py-3">
                        <div className="text-xs text-gray-600 max-w-xs">
                          {order.items.map(i => `${i.quantity}× ${i.menuItem.name}`).join(', ')}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">${order.total.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                          className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-orange-400 ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'menu' && (
        <div>
          {/* Restaurant Selector */}
          <div className="flex items-center gap-4 mb-4">
            <label className="text-sm font-medium text-gray-700">Restaurant:</label>
            <select
              value={selectedRestaurant ?? ''}
              onChange={e => setSelectedRestaurant(Number(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {restaurants.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <button
              onClick={() => { setShowMenuForm(true); setEditingItem(null); setMenuForm(emptyMenuForm); }}
              className="ml-auto bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition"
            >
              + Add Item
            </button>
          </div>

          {/* Add/Edit Form */}
          {showMenuForm && (
            <div className="bg-white rounded-2xl shadow-sm border border-orange-200 p-6 mb-6">
              <h3 className="font-bold text-gray-800 mb-4">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h3>
              <form onSubmit={handleMenuSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                  <input required value={menuForm.name} onChange={e => setMenuForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Price *</label>
                  <input required type="number" step="0.01" min="0" value={menuForm.price} onChange={e => setMenuForm(f => ({ ...f, price: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
                  <input required value={menuForm.category} onChange={e => setMenuForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Image URL</label>
                  <input value={menuForm.imageUrl} onChange={e => setMenuForm(f => ({ ...f, imageUrl: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Description *</label>
                  <textarea required value={menuForm.description} onChange={e => setMenuForm(f => ({ ...f, description: e.target.value }))}
                    rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div className="md:col-span-2 flex gap-3">
                  <button type="submit" disabled={formLoading}
                    className="bg-orange-500 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition disabled:opacity-50">
                    {formLoading ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
                  </button>
                  <button type="button" onClick={() => { setShowMenuForm(false); setEditingItem(null); }}
                    className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Menu Items Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {menuItems.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                <p className="text-4xl mb-3">🍽️</p>
                <p className="font-medium">No menu items yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Item</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Price</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Available</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {menuItems.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm text-gray-900">{item.name}</div>
                          <div className="text-xs text-gray-500 max-w-xs truncate">{item.description}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">{item.category}</span>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-orange-500">${item.price.toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleAvailable(item)}
                            className={`text-xs px-2 py-1 rounded-full font-medium ${item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                          >
                            {item.available ? '✓ Available' : '✗ Unavailable'}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => startEdit(item)} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium hover:bg-blue-200 transition">Edit</button>
                            <button onClick={() => handleDeleteItem(item.id)} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-medium hover:bg-red-200 transition">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
