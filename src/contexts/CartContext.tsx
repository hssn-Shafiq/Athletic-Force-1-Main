"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { 
  ApiCartItem, 
  AddToCartRequest, 
  UpdateCartQuantityRequest 
} from '@/lib/api/types';
import { 
  getCartApi, 
  addToCartApi, 
  updateCartItemApi, 
  removeCartItemApi, 
  syncCartApi 
} from '@/lib/api/cart';
import { toast } from 'react-toastify';

type CartContextValue = {
  items: ApiCartItem[];
  isLoading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  addItem: (payload: AddToCartRequest, animationOrigin?: HTMLElement | DOMRect) => Promise<void>;
  updateQuantity: (variantSku: string, quantity: number) => Promise<void>;
  removeItem: (variantSku: string) => Promise<void>;
  itemCount: number;
  totalPrice: number;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const LOCAL_CART_KEY = 'af1_guest_cart';

function getAnimationOriginRect(origin?: HTMLElement | DOMRect) {
  if (typeof DOMRect !== 'undefined' && origin instanceof DOMRect) {
    return { left: origin.left, top: origin.top, width: origin.width, height: origin.height };
  }

  const element = origin instanceof HTMLElement
    ? origin
    : document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  if (element) {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
  }

  return null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<ApiCartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Read guest cart from local storage
  const getGuestCart = useCallback((): ApiCartItem[] => {
    try {
      const data = localStorage.getItem(LOCAL_CART_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }, []);

  const saveGuestCart = useCallback((newItems: ApiCartItem[]) => {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(newItems));
    setItems(newItems);
  }, []);

  const clearCart = useCallback(async () => {
    // For authenticated users, the backend cart is typically cleared 
    // when an order is created, but we need to update the UI state.
    // For guests, we must manually clear local storage.
    localStorage.removeItem(LOCAL_CART_KEY);
    setItems([]);
  }, []);

  const loadCart = useCallback(async () => {
    if (authLoading) return;
    
    setIsLoading(true);
    try {
      if (isAuthenticated) {
        // Authenticated users: Check if we have guest items to sync first
        const guestItems = getGuestCart();
        if (guestItems.length > 0) {
          await syncCartApi({ guestItems });
          localStorage.removeItem(LOCAL_CART_KEY);
        }

        const res = await getCartApi();
        if (res.ok && res.cart) {
          setItems(res.cart.items);
        }
      } else {
        // Guest users
        setItems(getGuestCart());
      }
    } catch (error) {
      console.error('Failed to load cart', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, authLoading, getGuestCart]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const addItem = useCallback(async (payload: AddToCartRequest, animationOrigin?: HTMLElement | DOMRect) => {
    try {
      const sourceRect = getAnimationOriginRect(animationOrigin);
      if (isAuthenticated) {
        const res = await addToCartApi(payload);
        if (!res.ok || !res.cart) throw new Error(res.message || 'Cart update was not confirmed.');
        setItems(res.cart.items);
      } else {
        const currentItems = getGuestCart();
        const existingIndex = currentItems.findIndex(i => 
          i.variantSku === payload.variantSku && i.bundleId === payload.bundleId
        );
        
        if (existingIndex > -1) {
          currentItems[existingIndex].quantity += payload.quantity;
        } else {
          currentItems.push({
            ...payload,
            addedAt: new Date().toISOString(),
          } as ApiCartItem);
        }
        saveGuestCart(currentItems);
      }

      window.dispatchEvent(new CustomEvent('af1:cart-item-added', {
        detail: {
          imageUrl: payload.imageUrl,
          sourceRect,
          openCart: () => setIsCartOpen(true),
        },
      }));
      toast.success('Added to cart!', { position: 'bottom-left' });
    } catch (error) {
      console.error('Failed to add item', error);
      toast.error('Failed to add item to cart');
    }
  }, [isAuthenticated, getGuestCart, saveGuestCart]);

  const updateQuantity = useCallback(async (variantSku: string, quantity: number) => {
    try {
      if (quantity < 1) return;

      if (isAuthenticated) {
        const res = await updateCartItemApi({ variantSku, quantity });
        if (res.ok && res.cart) setItems(res.cart.items);
      } else {
        const currentItems = getGuestCart();
        const item = currentItems.find(i => i.variantSku === variantSku);
        if (item) {
          item.quantity = quantity;
          saveGuestCart(currentItems);
        }
      }
    } catch (error) {
      console.error('Failed to update quantity', error);
      toast.error('Failed to update cart');
    }
  }, [isAuthenticated, getGuestCart, saveGuestCart]);

  const removeItem = useCallback(async (variantSku: string) => {
    try {
      if (isAuthenticated) {
        const res = await removeCartItemApi(variantSku);
        if (res.ok && res.cart) setItems(res.cart.items);
      } else {
        const currentItems = getGuestCart();
        const itemToRemove = currentItems.find(i => i.variantSku === variantSku);
        
        let nextItems;
        if (itemToRemove && itemToRemove.bundleId) {
          nextItems = currentItems.filter(i => i.bundleId !== itemToRemove.bundleId);
        } else {
          nextItems = currentItems.filter(i => i.variantSku !== variantSku);
        }
        saveGuestCart(nextItems);
      }
      toast.info('Item removed from cart');
    } catch (error) {
      console.error('Failed to remove item', error);
      toast.error('Failed to remove item');
    }
  }, [isAuthenticated, getGuestCart, saveGuestCart]);

  const itemCount = useMemo(() => items.reduce((acc, item) => acc + item.quantity, 0), [items]);

  const totalPrice = useMemo(() => items.reduce((acc, item) => acc + (item.price * item.quantity), 0), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isLoading,
      isCartOpen,
      setIsCartOpen,
      addItem,
      updateQuantity,
      removeItem,
      itemCount,
      totalPrice,
      clearCart,
    }),
    [items, isLoading, isCartOpen, addItem, updateQuantity, removeItem, itemCount, totalPrice, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
