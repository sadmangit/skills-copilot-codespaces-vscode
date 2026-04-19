import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();

  const burgerPalace = await prisma.restaurant.create({
    data: {
      name: 'Burger Palace',
      cuisine: 'American',
      rating: 4.5,
      deliveryTime: 25,
      deliveryFee: 2.99,
      imageUrl: '/images/restaurants/burger-palace.svg',
      description: 'Home of the juiciest burgers in town. Fresh ingredients, bold flavors.',
      address: '123 Main St, Foodville',
      menuItems: {
        create: [
          {
            name: 'Classic Cheeseburger',
            description: 'Juicy beef patty with cheddar cheese, lettuce, tomato, and our secret sauce',
            price: 10.99,
            imageUrl: '/images/menu/classic-cheeseburger.svg',
            category: 'Burgers',
          },
          {
            name: 'BBQ Bacon Burger',
            description: 'Smoky BBQ sauce, crispy bacon, caramelized onions on a toasted brioche bun',
            price: 13.99,
            imageUrl: '/images/menu/bbq-bacon-burger.svg',
            category: 'Burgers',
          },
          {
            name: 'Mushroom Swiss Burger',
            description: 'Sautéed mushrooms, melted Swiss cheese, and garlic aioli',
            price: 12.99,
            imageUrl: '/images/menu/mushroom-swiss-burger.svg',
            category: 'Burgers',
          },
          {
            name: 'Crispy Chicken Sandwich',
            description: 'Crispy fried chicken breast with pickles and honey mustard',
            price: 11.99,
            imageUrl: '/images/menu/crispy-chicken-sandwich.svg',
            category: 'Sandwiches',
          },
          {
            name: 'Loaded Fries',
            description: 'Golden fries topped with cheese sauce, bacon bits, and chives',
            price: 7.99,
            imageUrl: '/images/menu/loaded-fries.svg',
            category: 'Sides',
          },
          {
            name: 'Onion Rings',
            description: 'Crispy battered onion rings served with ranch dipping sauce',
            price: 5.99,
            imageUrl: '/images/menu/onion-rings.svg',
            category: 'Sides',
          },
          {
            name: 'Chocolate Milkshake',
            description: 'Thick and creamy hand-spun chocolate milkshake',
            price: 5.99,
            imageUrl: '/images/menu/milkshake.svg',
            category: 'Drinks',
          },
        ],
      },
    },
  });

  const pizzaParadise = await prisma.restaurant.create({
    data: {
      name: 'Pizza Paradise',
      cuisine: 'Italian',
      rating: 4.8,
      deliveryTime: 35,
      deliveryFee: 1.99,
      imageUrl: '/images/restaurants/pizza-paradise.svg',
      description: 'Authentic Neapolitan pizzas baked in our wood-fired oven. Est. 1995.',
      address: '456 Oak Ave, Foodville',
      menuItems: {
        create: [
          {
            name: 'Margherita Pizza',
            description: 'Classic tomato sauce, fresh mozzarella, basil leaves, extra virgin olive oil',
            price: 14.99,
            imageUrl: '/images/menu/margherita-pizza.svg',
            category: 'Pizzas',
          },
          {
            name: 'Pepperoni Pizza',
            description: 'Generous layers of pepperoni over tomato sauce and mozzarella',
            price: 16.99,
            imageUrl: '/images/menu/pepperoni-pizza.svg',
            category: 'Pizzas',
          },
          {
            name: 'BBQ Chicken Pizza',
            description: 'Tangy BBQ sauce, grilled chicken, red onions, cilantro',
            price: 17.99,
            imageUrl: '/images/menu/bbq-chicken-pizza.svg',
            category: 'Pizzas',
          },
          {
            name: 'Veggie Supreme',
            description: 'Bell peppers, mushrooms, olives, onions, and artichoke hearts',
            price: 15.99,
            imageUrl: '/images/menu/veggie-supreme.svg',
            category: 'Pizzas',
          },
          {
            name: 'Caesar Salad',
            description: 'Romaine lettuce, parmesan, croutons, and classic Caesar dressing',
            price: 9.99,
            imageUrl: '/images/menu/caesar-salad.svg',
            category: 'Salads',
          },
          {
            name: 'Garlic Bread',
            description: 'Toasted bread with garlic butter and herbs, served with marinara',
            price: 5.99,
            imageUrl: '/images/menu/garlic-bread.svg',
            category: 'Starters',
          },
          {
            name: 'Tiramisu',
            description: 'Classic Italian dessert with mascarpone and espresso-soaked ladyfingers',
            price: 7.99,
            imageUrl: '/images/menu/tiramisu.svg',
            category: 'Desserts',
          },
        ],
      },
    },
  });

  const sushiZen = await prisma.restaurant.create({
    data: {
      name: 'Sushi Zen',
      cuisine: 'Japanese',
      rating: 4.7,
      deliveryTime: 40,
      deliveryFee: 3.99,
      imageUrl: '/images/restaurants/sushi-zen.svg',
      description: 'Premium sushi and Japanese cuisine crafted by master chefs with fresh daily ingredients.',
      address: '789 Cherry Blossom Ln, Foodville',
      menuItems: {
        create: [
          {
            name: 'Dragon Roll',
            description: 'Shrimp tempura inside, avocado and eel on top, eel sauce drizzle',
            price: 16.99,
            imageUrl: '/images/menu/dragon-roll.svg',
            category: 'Rolls',
          },
          {
            name: 'Spicy Tuna Roll',
            description: 'Fresh tuna with spicy mayo, cucumber, and sesame seeds',
            price: 14.99,
            imageUrl: '/images/menu/spicy-tuna-roll.svg',
            category: 'Rolls',
          },
          {
            name: 'Rainbow Roll',
            description: 'California roll topped with assorted sashimi: tuna, salmon, yellowtail',
            price: 17.99,
            imageUrl: '/images/menu/rainbow-roll.svg',
            category: 'Rolls',
          },
          {
            name: 'Salmon Nigiri (2pc)',
            description: 'Hand-pressed sushi rice topped with fresh Atlantic salmon',
            price: 8.99,
            imageUrl: '/images/menu/salmon-nigiri.svg',
            category: 'Nigiri',
          },
          {
            name: 'Edamame',
            description: 'Steamed young soybeans lightly salted',
            price: 4.99,
            imageUrl: '/images/menu/edamame.svg',
            category: 'Starters',
          },
          {
            name: 'Miso Soup',
            description: 'Traditional Japanese miso broth with tofu and wakame seaweed',
            price: 3.99,
            imageUrl: '/images/menu/miso-soup.svg',
            category: 'Starters',
          },
          {
            name: 'Matcha Ice Cream',
            description: 'Creamy green tea ice cream with red bean and mochi',
            price: 6.99,
            imageUrl: '/images/menu/matcha-ice-cream.svg',
            category: 'Desserts',
          },
        ],
      },
    },
  });

  console.log('Seeded:', { burgerPalace: burgerPalace.id, pizzaParadise: pizzaParadise.id, sushiZen: sushiZen.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
