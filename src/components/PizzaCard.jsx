import { useState } from 'react';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';

const SIZES = [
  { key: 'small', label: 'Small 10"', icon: 'S' },
  { key: 'medium', label: 'Medium 14"', icon: 'M' },
  { key: 'large', label: 'Large 18"', icon: 'L' },
];

const CRUSTS = ['Thin', 'Classic', 'Thick', 'Stuffed'];

const EXTRA_TOPPINGS = [
  'Extra Cheese', 'Pepperoni', 'Sausage', 'Bacon', 'Mushrooms',
  'Onions', 'Bell Peppers', 'Olives', 'Jalapeños', 'Pineapple',
  'Spinach', 'Anchovies', 'Artichokes', 'Sun-dried Tomatoes',
];

const TOPPING_PRICE = 1.50;

export default function PizzaCard({ pizza }) {
  const [isOpen, setIsOpen] = useState(false);
  const [size, setSize] = useState('medium');
  const [crust, setCrust] = useState('Classic');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const { addItem, setIsOpen: setCartOpen } = useCart();

  const basePrice = pizza.prices?.[size] || 14.99;
  const toppingsPrice = selectedToppings.length * TOPPING_PRICE;
  const totalPrice = basePrice + toppingsPrice;

  function toggleTopping(topping) {
    setSelectedToppings((prev) =>
      prev.includes(topping) ? prev.filter((t) => t !== topping) : [...prev, topping]
    );
  }

  function handleAddToCart() {
    addItem({
      pizzaId: pizza.id,
      name: pizza.name,
      size,
      crust,
      toppings: [...(pizza.toppings || []), ...selectedToppings],
      extraToppings: selectedToppings,
      specialInstructions,
      price: totalPrice,
      imageUrl: pizza.imageUrl,
    });
    toast.success(`${pizza.name} added to cart!`);
    setIsOpen(false);
    setCartOpen(true);
    // Reset customization
    setSelectedToppings([]);
    setSpecialInstructions('');
  }

  return (
    <>
      <div className="card overflow-hidden group cursor-pointer" onClick={() => setIsOpen(true)}>
        <div className="h-48 overflow-hidden relative">
          <img
            src={pizza.imageUrl}
            alt={pizza.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute top-3 right-3">
            <span className="badge bg-white/90 text-pizza-brown capitalize">{pizza.category}</span>
          </div>
          {pizza.customizable && (
            <div className="absolute top-3 left-3">
              <span className="badge bg-pizza-gold text-white">Customizable</span>
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg font-bold mb-1">{pizza.name}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{pizza.description}</p>
          <div className="flex items-center justify-between">
            <div className="text-pizza-red font-bold">
              From ${pizza.prices?.small?.toFixed(2) || '10.99'}
            </div>
            <button
              className="bg-pizza-red text-white text-sm font-medium py-1.5 px-4 rounded-lg hover:bg-pizza-darkRed transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(true);
              }}
            >
              Customize
            </button>
          </div>
        </div>
      </div>

      {/* Customization Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setIsOpen(false)}>
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48">
              <img src={pizza.imageUrl} alt={pizza.name} className="w-full h-full object-cover rounded-t-2xl" />
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-3 right-3 bg-white/90 rounded-full w-8 h-8 flex items-center justify-center text-gray-700 hover:bg-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <h2 className="font-display text-2xl font-bold mb-1">{pizza.name}</h2>
              <p className="text-gray-600 text-sm mb-6">{pizza.description}</p>

              {/* Size */}
              <div className="mb-5">
                <h4 className="font-semibold mb-2">Size</h4>
                <div className="flex gap-3">
                  {SIZES.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => setSize(s.key)}
                      className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        size === s.key
                          ? 'border-pizza-red bg-pizza-red/5 text-pizza-red'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <div className="font-bold">{s.icon}</div>
                      <div className="text-xs">{s.label}</div>
                      <div className="text-xs font-bold">${pizza.prices?.[s.key]?.toFixed(2)}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Crust */}
              <div className="mb-5">
                <h4 className="font-semibold mb-2">Crust</h4>
                <div className="flex flex-wrap gap-2">
                  {CRUSTS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCrust(c)}
                      className={`py-1.5 px-4 rounded-full text-sm font-medium transition-all ${
                        crust === c
                          ? 'bg-pizza-red text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default toppings */}
              {pizza.toppings?.length > 0 && (
                <div className="mb-5">
                  <h4 className="font-semibold mb-2">Included Toppings</h4>
                  <div className="flex flex-wrap gap-2">
                    {pizza.toppings.map((t) => (
                      <span key={t} className="badge bg-green-100 text-green-700">{t}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Extra Toppings */}
              <div className="mb-5">
                <h4 className="font-semibold mb-2">
                  Extra Toppings <span className="text-sm text-gray-500 font-normal">(+${TOPPING_PRICE.toFixed(2)} each)</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {EXTRA_TOPPINGS.map((t) => (
                    <button
                      key={t}
                      onClick={() => toggleTopping(t)}
                      className={`py-1 px-3 rounded-full text-sm transition-all ${
                        selectedToppings.includes(t)
                          ? 'bg-pizza-gold text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Instructions */}
              <div className="mb-6">
                <h4 className="font-semibold mb-2">Special Instructions</h4>
                <textarea
                  className="input-field h-20 resize-none"
                  placeholder="Any allergies or special requests..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                />
              </div>

              {/* Add to Cart */}
              <button onClick={handleAddToCart} className="btn-primary w-full text-lg">
                Add to Cart — ${totalPrice.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
