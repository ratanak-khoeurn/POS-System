'use client';

import { useEffect, useState } from 'react';

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCategories: 0,
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');

    const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.total || 0), 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const totalCategories = categories.length;

    setStats({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCategories,
    });

    setRecentOrders(orders.slice(-5).reverse());
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: '💰',
      bgColor: 'bg-blue-100 dark:bg-blue-900',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: '📋',
      bgColor: 'bg-green-100 dark:bg-green-900',
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: '📦',
      bgColor: 'bg-purple-100 dark:bg-purple-900',
    },
    {
      title: 'Total Categories',
      value: stats.totalCategories,
      icon: '📂',
      bgColor: 'bg-orange-100 dark:bg-orange-900',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-card rounded-lg shadow-md p-6 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
                <p className="text-2xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} rounded-lg p-4 text-3xl`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border">
                <tr>
                  <th className="text-left py-3 font-semibold">Order ID</th>
                  <th className="text-left py-3 font-semibold">Items</th>
                  <th className="text-left py-3 font-semibold">Total</th>
                  <th className="text-left py-3 font-semibold">Date</th>
                  <th className="text-left py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3">{order.id}</td>
                    <td className="py-3">{order.items?.length || 0} items</td>
                    <td className="py-3 font-semibold">${(order.total || 0).toFixed(2)}</td>
                    <td className="py-3">{new Date(order.timestamp).toLocaleDateString()}</td>
                    <td className="py-3">
                      <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-xs font-semibold">
                        Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-8">No orders yet</p>
        )}
      </div>
    </div>
  );
}
