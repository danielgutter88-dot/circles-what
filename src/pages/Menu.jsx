import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import PizzaCard from '../components/PizzaCard';

const CATEGORIES = ['all', 'classic', 'specialty', 'build-your-own'];

const FALLBACK_MENU = [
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
    description: 'Mozzarella, gorgonzola, parmesan, fontina — a cheese lover\'s dream',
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

export default function Menu() {
  const [pizzas, setPizzas] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMenu() {
      try {
        const q = query(collection(db, 'pizzas'), where('available', '==', true));
        const snap = await getDocs(q);
        if (snap.empty) {
          setPizzas(FALLBACK_MENU);
        } else {
          setPizzas(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch {
        setPizzas(FALLBACK_MENU);
      } finally {
        setLoading(false);
      }
    }
    fetchMenu();
  }, []);

  const filtered = category === 'all' ? pizzas : pizzas.filter((p) => p.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="section-title mb-4">Our Menu</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Every pizza is handcrafted with love, using our signature dough recipe
          and baked to perfection in our wood-fired oven.
        </p>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-5 py-2 rounded-full font-medium capitalize transition-all ${
              category === cat
                ? 'bg-pizza-red text-white shadow-md'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat === 'all' ? 'All Pizzas' : cat.replace('-', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-48 bg-gray-200 rounded-t-xl" />
              <div className="p-6 space-y-3">
                <div className="h-5 bg-gray-200 rounded w-2/3" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((pizza) => (
            <PizzaCard key={pizza.id} pizza={pizza} />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-xl">No pizzas found in this category.</p>
        </div>
      )}
    </div>
  );
}
