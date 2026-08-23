import { useState, useEffect } from 'react';

export type CartItem = {
  productId: string;
  quantity: number;
};

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('u42-cart');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
  }, []);

  const saveItems = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem('u42-cart', JSON.stringify(newItems));
  };

  const add = (productId: string, quantity: number = 1) => {
    const existing = items.find(item => item.productId === productId);
    if (existing) {
      saveItems(items.map(item => 
        item.productId === productId 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      saveItems([...items, { productId, quantity }]);
    }
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      remove(productId);
    } else {
      saveItems(items.map(item => 
        item.productId === productId ? { ...item, quantity } : item
      ));
    }
  };

  const remove = (productId: string) => {
    saveItems(items.filter(item => item.productId !== productId));
  };

  const clear = () => {
    saveItems([]);
  };

  return { items, add, updateQuantity, remove, clear };
}
