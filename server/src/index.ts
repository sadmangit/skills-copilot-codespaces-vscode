import express from 'express';
import cors from 'cors';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static images from public/images at repo root
// __dirname when running with ts-node = server/src/
// __dirname when compiled = server/dist/
// Both need ../../public/images to reach repo root public/images
app.use('/images', express.static(path.join(__dirname, '../../public/images')));

// ==================== RESTAURANTS ====================
app.get('/restaurants', async (_req, res) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      orderBy: { rating: 'desc' },
    });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch restaurants' });
  }
});

app.get('/restaurants/:id', async (req, res) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch restaurant' });
  }
});

app.get('/restaurants/:id/menu', async (req, res) => {
  try {
    const items = await prisma.menuItem.findMany({
      where: { restaurantId: Number(req.params.id), available: true },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// ==================== ORDERS ====================
function generateOrderNumber(): string {
  return 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();
}

app.post('/orders', async (req, res) => {
  try {
    const { restaurantId, customerName, phone, address, items } = req.body;
    if (!restaurantId || !customerName || !phone || !address || !items?.length) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const restaurant = await prisma.restaurant.findUnique({ where: { id: Number(restaurantId) } });
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });

    const menuItemIds = items.map((i: { menuItemId: number; quantity: number }) => i.menuItemId);
    const menuItems = await prisma.menuItem.findMany({ where: { id: { in: menuItemIds } } });

    const subtotal = items.reduce((sum: number, item: { menuItemId: number; quantity: number }) => {
      const mi = menuItems.find((m) => m.id === item.menuItemId);
      return sum + (mi ? mi.price * item.quantity : 0);
    }, 0);
    const deliveryFee = restaurant.deliveryFee;
    const tax = subtotal * 0.08;
    const total = subtotal + deliveryFee + tax;

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName,
        phone,
        address,
        restaurantId: Number(restaurantId),
        subtotal,
        deliveryFee,
        tax,
        total,
        items: {
          create: items.map((item: { menuItemId: number; quantity: number }) => {
            const mi = menuItems.find((m) => m.id === item.menuItemId)!;
            return {
              menuItemId: item.menuItemId,
              quantity: item.quantity,
              price: mi.price,
            };
          }),
        },
      },
      include: { items: { include: { menuItem: true } }, restaurant: true },
    });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

app.get('/orders/:id', async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: Number(req.params.id) },
      include: { items: { include: { menuItem: true } }, restaurant: true },
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// ==================== ADMIN ====================
app.get('/admin/orders', async (_req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { menuItem: true } }, restaurant: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

app.patch('/admin/orders/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PLACED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const order = await prisma.order.update({
      where: { id: Number(req.params.id) },
      data: { status },
      include: { items: { include: { menuItem: true } }, restaurant: true },
    });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

app.get('/admin/restaurants/:id/menu', async (req, res) => {
  try {
    const items = await prisma.menuItem.findMany({
      where: { restaurantId: Number(req.params.id) },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch menu items' });
  }
});

app.post('/admin/restaurants/:id/menu', async (req, res) => {
  try {
    const { name, description, price, imageUrl, category } = req.body;
    const item = await prisma.menuItem.create({
      data: {
        name,
        description,
        price: Number(price),
        imageUrl: imageUrl || '/images/menu/default.svg',
        category,
        restaurantId: Number(req.params.id),
      },
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create menu item' });
  }
});

app.put('/admin/menu/:id', async (req, res) => {
  try {
    const { name, description, price, imageUrl, category, available } = req.body;
    const item = await prisma.menuItem.update({
      where: { id: Number(req.params.id) },
      data: { name, description, price: Number(price), imageUrl, category, available },
    });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

app.delete('/admin/menu/:id', async (req, res) => {
  try {
    await prisma.menuItem.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
