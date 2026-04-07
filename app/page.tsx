'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/Dashboard';
import CategoryManagement from '@/components/CategoryManagement';
import ProductManagement from '@/components/ProductManagement';
import Cart from '@/components/Cart';
import OrderManagement from '@/components/OrderManagement';
import Header from '@/components/Header';

type NavItem = 'dashboard' | 'categories' | 'products' | 'cart' | 'orders';

export default function Home() {
  const [currentPage, setCurrentPage] = useState<NavItem>('dashboard');
  const [cartCount, setCartCount] = useState(0);

  const handleNavigate = (page: NavItem) => {
    setCurrentPage(page);
  };

  const updateCartCount = (count: number) => {
    setCartCount(count);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header currentPage={currentPage} onNavigate={handleNavigate} cartCount={cartCount} />
      
      <main className="pt-16">
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'categories' && <CategoryManagement />}
        {currentPage === 'products' && <ProductManagement />}
        {currentPage === 'cart' && <Cart onCartCountChange={updateCartCount} />}
        {currentPage === 'orders' && <OrderManagement />}
      </main>
    </div>
  );
}
