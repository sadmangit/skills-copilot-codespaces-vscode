export interface Restaurant {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: number;
  deliveryFee: number;
  imageUrl: string;
  description: string;
  address: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  available: boolean;
  restaurantId: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  status: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  restaurantId: number;
  restaurant: Restaurant;
  items: OrderItem[];
  createdAt: string;
}

export interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  menuItem: MenuItem;
}
