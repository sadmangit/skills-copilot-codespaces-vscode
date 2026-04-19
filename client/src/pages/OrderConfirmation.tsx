import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchOrder } from '../api';
import { Order } from '../types';

const STATUS_STEPS = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const STATUS_LABELS: Record<string, string> = {
  PLACED: 'Order Placed',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};
const STATUS_ICONS: Record<string, string> = {
  PLACED: '📋',
  PREPARING: '👨‍🍳',
  OUT_FOR_DELIVERY: '🛵',
  DELIVERED: '✅',
  CANCELLED: '❌',
};

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchOrder(Number(id))
      .then(setOrder)
      .catch(() => setError('Failed to load order details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent"></div>
    </div>
  );

  if (error || !order) return (
    <div className="max-w-2xl mx-auto mt-16 p-6 bg-red-50 rounded-xl text-center">
      <p className="text-red-600 font-medium">{error || 'Order not found'}</p>
      <Link to="/" className="text-orange-500 mt-4 block hover:underline">← Back to restaurants</Link>
    </div>
  );

  const currentStepIndex = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 text-center">
        <div className="text-5xl mb-3">{isCancelled ? '❌' : '🎉'}</div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isCancelled ? 'Order Cancelled' : 'Order Confirmed!'}
        </h1>
        <p className="text-gray-500 mt-1">Order #{order.orderNumber}</p>
        <p className="text-sm text-gray-400 mt-1">
          from {order.restaurant.name}
        </p>
      </div>

      {/* Status Tracker */}
      {!isCancelled && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="font-bold text-gray-800 mb-4">Order Status</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0" />
            <div
              className="absolute top-5 left-0 h-0.5 bg-orange-500 z-0 transition-all duration-500"
              style={{ width: currentStepIndex >= 0 ? `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }}
            />
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={step} className="flex flex-col items-center relative z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all ${
                    isCompleted ? 'bg-orange-500' : 'bg-gray-200'
                  } ${isCurrent ? 'ring-4 ring-orange-200' : ''}`}>
                    {isCompleted ? STATUS_ICONS[step] : '○'}
                  </div>
                  <span className={`text-xs mt-2 font-medium text-center max-w-16 leading-tight ${
                    isCurrent ? 'text-orange-500' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    {STATUS_LABELS[step]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Details */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-4">Order Details</h2>
        <div className="space-y-2 mb-4">
          {order.items.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.quantity}× {item.menuItem.name}</span>
              <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 space-y-1">
          <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between text-sm text-gray-600"><span>Delivery fee</span><span>${order.deliveryFee.toFixed(2)}</span></div>
          <div className="flex justify-between text-sm text-gray-600"><span>Tax</span><span>${order.tax.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span className="text-orange-500">${order.total.toFixed(2)}</span></div>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-3">Delivery Information</h2>
        <div className="space-y-2 text-sm text-gray-700">
          <p><span className="font-medium">Name:</span> {order.customerName}</p>
          <p><span className="font-medium">Phone:</span> {order.phone}</p>
          <p><span className="font-medium">Address:</span> {order.address}</p>
        </div>
      </div>

      <Link
        to="/"
        className="block w-full text-center bg-orange-500 text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transition"
      >
        Order More Food
      </Link>
    </div>
  );
}
