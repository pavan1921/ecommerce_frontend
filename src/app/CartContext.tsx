'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';

// Define the shape of a cart item
interface CartItem {
  _id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

// Define the shape of the cart context
interface CartContextType {
  cart: CartItem[];
  cartCount: number;
  addToCart: (product: any) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void; // New function to clear the cart
}

// Create the context with a default value
const CartContext = createContext<CartContextType | undefined>(undefined);

// Define the CartProvider component
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { user } = useAuth();
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const saveCartToDatabase = async (updatedCart: CartItem[]) => {
    if (!user) return;
    try {
      await fetch('http://localhost:5000/api/users/cart', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ cart: updatedCart }),
      });
    } catch (error) {
      console.error('Failed to save cart to database', error);
    }
  };

  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        try {
          const res = await fetch('http://localhost:5000/api/users/cart', {
            headers: {
              'Authorization': `Bearer ${user.token}`,
            },
          });
          if (res.ok) {
            const userCart = await res.json();
            setCart(userCart);
          }
        } catch (error) {
          console.error('Failed to load user cart', error);
          setCart([]);
        }
      } else {
        setCart([]);
      }
    };

    loadCart();
  }, [user]);

  const addToCart = (product: any) => {
    const updatedCart = [...cart];
    const existingItem = updatedCart.find((item) => item._id === product._id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      updatedCart.push({ ...product, quantity: 1 });
    }

    setCart(updatedCart);
    saveCartToDatabase(updatedCart);
  };

  const removeFromCart = (id: string) => {
    const updatedCart = cart.filter((item) => item._id !== id);
    setCart(updatedCart);
    saveCartToDatabase(updatedCart);
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }

    const updatedCart = cart.map((item) =>
      item._id === id ? { ...item, quantity: quantity } : item
    );
    setCart(updatedCart);
    saveCartToDatabase(updatedCart);
  };

  const clearCart = () => {
    setCart([]);
    saveCartToDatabase([]);
  };

  return (
    <CartContext.Provider value={{ cart, cartCount, addToCart, removeFromCart, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use the cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};