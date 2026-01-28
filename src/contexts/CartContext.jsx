import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function useCart() {
  return useContext(CartContext);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('pizza-cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('pizza-cart', JSON.stringify(items));
  }, [items]);

  function addItem(pizza) {
    const id = `${pizza.pizzaId}-${pizza.size}-${pizza.crust}-${(pizza.toppings || []).sort().join(',')}`;
    setItems((prev) => {
      const existing = prev.find((item) => item.cartId === id);
      if (existing) {
        return prev.map((item) =>
          item.cartId === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...pizza, cartId: id, quantity: 1 }];
    });
  }

  function removeItem(cartId) {
    setItems((prev) => prev.filter((item) => item.cartId !== cartId));
  }

  function updateQuantity(cartId, quantity) {
    if (quantity < 1) {
      removeItem(cartId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.cartId === cartId ? { ...item, quantity } : item))
    );
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    items,
    isOpen,
    setIsOpen,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    itemCount,
    subtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
