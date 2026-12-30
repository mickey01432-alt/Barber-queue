'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ShopWithDistance } from '@/types';
import { mockShops } from '@/lib/mock-data';

interface ShopStoreCtx {
  shops: ShopWithDistance[];
  addShop: (shop: ShopWithDistance) => void;
  updateShop: (id: string, updates: Partial<ShopWithDistance>) => void;
}

const ShopStoreContext = createContext<ShopStoreCtx | null>(null);

export function ShopStoreProvider({ children }: { children: ReactNode }) {
  const [shops, setShops] = useState<ShopWithDistance[]>(mockShops);

  const addShop = (shop: ShopWithDistance) =>
    setShops(prev => [shop, ...prev]);

  const updateShop = (id: string, updates: Partial<ShopWithDistance>) =>
    setShops(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));

  return (
    <ShopStoreContext.Provider value={{ shops, addShop, updateShop }}>
      {children}
    </ShopStoreContext.Provider>
  );
}

export function useShopStore() {
  const ctx = useContext(ShopStoreContext);
  if (!ctx) throw new Error('useShopStore must be used within ShopStoreProvider');
  return ctx;
}
