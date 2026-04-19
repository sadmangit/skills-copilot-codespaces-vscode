import axios from 'axios';
import { Restaurant, MenuItem, Order } from './types';

const api = axios.create({
  baseURL: '',
});

export const fetchRestaurants = () => api.get<Restaurant[]>('/restaurants').then(r => r.data);
export const fetchRestaurant = (id: number) => api.get<Restaurant>(`/restaurants/${id}`).then(r => r.data);
export const fetchMenu = (restaurantId: number) => api.get<MenuItem[]>(`/restaurants/${restaurantId}/menu`).then(r => r.data);
export const placeOrder = (data: unknown) => api.post<Order>('/orders', data).then(r => r.data);
export const fetchOrder = (id: number) => api.get<Order>(`/orders/${id}`).then(r => r.data);
export const fetchAdminOrders = () => api.get<Order[]>('/admin/orders').then(r => r.data);
export const updateOrderStatus = (id: number, status: string) => api.patch<Order>(`/admin/orders/${id}/status`, { status }).then(r => r.data);
export const fetchAdminMenu = (restaurantId: number) => api.get<MenuItem[]>(`/admin/restaurants/${restaurantId}/menu`).then(r => r.data);
export const createMenuItem = (restaurantId: number, data: unknown) => api.post<MenuItem>(`/admin/restaurants/${restaurantId}/menu`, data).then(r => r.data);
export const updateMenuItem = (id: number, data: unknown) => api.put<MenuItem>(`/admin/menu/${id}`, data).then(r => r.data);
export const deleteMenuItem = (id: number) => api.delete(`/admin/menu/${id}`);
