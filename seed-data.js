/**
 * Seed script for Pizza Fire Kitchen Firestore database.
 *
 * Usage:
 *   1. Install firebase-admin: npm install firebase-admin
 *   2. Download your Firebase service account key JSON from
 *      Firebase Console > Project Settings > Service accounts > Generate new private key
 *   3. Set the GOOGLE_APPLICATION_CREDENTIALS environment variable:
 *      export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
 *   4. Run: node seed-data.js
 */

const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

const pizzas = [
  {
    id: 'margherita',
    name: 'The Margherita',
    description: 'San Marzano tomato sauce, fresh mozzarella di bufala, basil, extra virgin olive oil',
    category: 'classic',
    prices: { small: 11.99, medium: 14.99, large: 17.99 },
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop',
    toppings: ['Fresh Mozzarella', 'Basil', 'Olive Oil'],
    available: true,
  },
  {
    id: 'pepperoni',
    name: 'Classic Pepperoni',
    description: 'Tomato sauce, mozzarella, generous layers of pepperoni, oregano',
    category: 'classic',
    prices: { small: 12.99, medium: 15.99, large: 18.99 },
    imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop',
    toppings: ['Mozzarella', 'Pepperoni', 'Oregano'],
    available: true,
  },
  {
    id: 'quattro-formaggi',
    name: 'Quattro Formaggi',
    description: "Mozzarella, gorgonzola, parmesan, fontina — a cheese lover's dream",
    category: 'classic',
    prices: { small: 13.99, medium: 16.99, large: 19.99 },
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop',
    toppings: ['Mozzarella', 'Gorgonzola', 'Parmesan', 'Fontina'],
    available: true,
  },
  {
    id: 'hawaiian',
    name: 'Hawaiian Paradise',
    description: 'Tomato sauce, mozzarella, smoked ham, fresh pineapple, jalapeño',
    category: 'classic',
    prices: { small: 12.99, medium: 15.99, large: 18.99 },
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop',
    toppings: ['Mozzarella', 'Smoked Ham', 'Pineapple'],
    available: true,
  },
  {
    id: 'truffle-mushroom',
    name: 'Truffle Mushroom',
    description: 'Truffle cream base, wild mushroom medley, fontina, fresh thyme, arugula',
    category: 'specialty',
    prices: { small: 15.99, medium: 18.99, large: 21.99 },
    imageUrl: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&h=300&fit=crop',
    toppings: ['Wild Mushrooms', 'Fontina', 'Thyme', 'Arugula', 'Truffle Oil'],
    available: true,
  },
  {
    id: 'diavola',
    name: 'Spicy Diavola',
    description: 'Spicy salami, Calabrian chili, roasted peppers, smoked mozzarella, honey drizzle',
    category: 'specialty',
    prices: { small: 14.99, medium: 17.99, large: 20.99 },
    imageUrl: 'https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=400&h=300&fit=crop',
    toppings: ['Spicy Salami', 'Calabrian Chili', 'Roasted Peppers', 'Smoked Mozzarella'],
    available: true,
  },
  {
    id: 'prosciutto-fig',
    name: 'Prosciutto & Fig',
    description: 'Prosciutto di Parma, fig jam, gorgonzola, arugula, balsamic glaze',
    category: 'specialty',
    prices: { small: 16.99, medium: 19.99, large: 22.99 },
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400&h=300&fit=crop',
    toppings: ['Prosciutto', 'Fig Jam', 'Gorgonzola', 'Arugula'],
    available: true,
  },
  {
    id: 'bbq-chicken',
    name: 'BBQ Chicken',
    description: 'BBQ sauce, grilled chicken, red onion, cilantro, smoked gouda',
    category: 'specialty',
    prices: { small: 14.99, medium: 17.99, large: 20.99 },
    imageUrl: 'https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=300&fit=crop',
    toppings: ['Grilled Chicken', 'Red Onion', 'Cilantro', 'Smoked Gouda'],
    available: true,
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean Garden',
    description: 'Olive oil base, sun-dried tomatoes, artichokes, kalamata olives, feta, fresh herbs',
    category: 'specialty',
    prices: { small: 14.99, medium: 17.99, large: 20.99 },
    imageUrl: 'https://images.unsplash.com/photo-1564936281403-f039e3e0f705?w=400&h=300&fit=crop',
    toppings: ['Sun-dried Tomatoes', 'Artichokes', 'Kalamata Olives', 'Feta'],
    available: true,
  },
  {
    id: 'build-your-own',
    name: 'Build Your Own',
    description: 'Start with our house-made dough and San Marzano sauce, then add your favorite toppings',
    category: 'build-your-own',
    prices: { small: 10.99, medium: 13.99, large: 16.99 },
    imageUrl: 'https://images.unsplash.com/photo-1586999768265-24af89630739?w=400&h=300&fit=crop',
    toppings: [],
    available: true,
    customizable: true,
  },
];

async function seed() {
  console.log('Seeding pizza menu...');
  const batch = db.batch();

  for (const pizza of pizzas) {
    const { id, ...data } = pizza;
    batch.set(db.doc(`pizzas/${id}`), data);
  }

  await batch.commit();
  console.log(`Seeded ${pizzas.length} pizzas.`);

  // Seed default printer config
  await db.doc('printerConfig/default').set({
    printNodeApiKey: '',
    printerId: '',
    printerName: '',
    enabled: false,
  });
  console.log('Created default printer config.');

  console.log('Done! You can now run the app.');
}

seed().catch(console.error);
