'use client';

import { useState, useEffect } from 'react';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

interface Order {
  id: string;
  items: CartItem[];
  total: number;
  timestamp: string;
}

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    const saved = localStorage.getItem('orders');
    if (saved) {
      const ordersData = JSON.parse(saved);
      setOrders(ordersData.reverse());
    }
  };

  const handlePrintOrder = (order: Order) => {
    const printWindow = window.open('', '', 'height=500,width=800');
    if (printWindow) {
      const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Order ${order.id}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
              .order-id { font-size: 24px; font-weight: bold; }
              .order-date { color: #666; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
              th { background-color: #f5f5f5; font-weight: bold; }
              .total-row { background-color: #f5f5f5; font-weight: bold; }
              .summary { margin-top: 30px; }
              .summary-item { display: flex; justify-content: space-between; margin: 10px 0; }
              .amount { font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="order-id">${order.id}</div>
              <div class="order-date">${new Date(order.timestamp).toLocaleString()}</div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map((item) => `
                  <tr>
                    <td>${item.name}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>${item.quantity}</td>
                    <td>$${item.total.toFixed(2)}</td>
                  </tr>
                `).join('')}
                <tr class="total-row">
                  <td colspan="3">Total</td>
                  <td>$${order.total.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
            <div class="summary">
              <div class="summary-item">
                <span>Items:</span>
                <span class="amount">${totalItems}</span>
              </div>
              <div class="summary-item">
                <span>Status:</span>
                <span class="amount">Completed</span>
              </div>
            </div>
            <script>
              window.print();
            </script>
          </body>
        </html>
      `;
      printWindow.document.write(html);
      printWindow.document.close();
    }
  };

  const handleDeleteOrder = (id: string) => {
    if (confirm('Are you sure you want to delete this order?')) {
      const updatedOrders = orders.filter((order) => order.id !== id);
      setOrders(updatedOrders);
      localStorage.setItem('orders', JSON.stringify(updatedOrders.reverse()));
    }
  };

  const filteredOrders = orders.filter(() => {
    if (filterStatus === 'all') return true;
    return true;
  });

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
  const totalOrderCount = filteredOrders.length;
  const averageOrderValue = totalOrderCount > 0 ? totalRevenue / totalOrderCount : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Order Management</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-muted-foreground text-sm font-medium">Total Revenue</p>
          <p className="text-2xl font-bold text-accent mt-2">${totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-muted-foreground text-sm font-medium">Total Orders</p>
          <p className="text-2xl font-bold mt-2">{totalOrderCount}</p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-muted-foreground text-sm font-medium">Average Order Value</p>
          <p className="text-2xl font-bold mt-2">${averageOrderValue.toFixed(2)}</p>
        </div>
      </div>

      {/* Orders List */}
      <div className="mb-6">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="all">All Orders</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="space-y-4">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-card rounded-lg shadow-md border border-border overflow-hidden">
              {/* Order Header */}
              <div
                onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                className="p-6 cursor-pointer hover:bg-muted/50 transition-colors flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-2">
                    <h3 className="text-lg font-bold">{order.id}</h3>
                    <span className="inline-block px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-xs font-semibold w-fit">
                      Completed
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(order.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-accent">${order.total.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                </div>
              </div>

              {/* Order Details */}
              {expandedOrderId === order.id && (
                <div className="border-t border-border p-6 bg-muted/30">
                  <h4 className="font-semibold mb-4">Order Items</h4>
                  <div className="overflow-x-auto mb-6">
                    <table className="w-full text-sm">
                      <thead className="border-b border-border">
                        <tr>
                          <th className="text-left py-2 font-semibold">Product</th>
                          <th className="text-right py-2 font-semibold">Price</th>
                          <th className="text-right py-2 font-semibold">Qty</th>
                          <th className="text-right py-2 font-semibold">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={item.id} className="border-b border-border hover:bg-muted/50">
                            <td className="py-3">{item.name}</td>
                            <td className="text-right py-3">${item.price.toFixed(2)}</td>
                            <td className="text-right py-3">{item.quantity}</td>
                            <td className="text-right py-3 font-semibold">${item.total.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border">
                    <button
                      onClick={() => handlePrintOrder(order)}
                      className="flex-1 bg-accent text-accent-foreground px-4 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity"
                    >
                      🖨️ Print Receipt
                    </button>
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors font-semibold"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <p className="text-muted-foreground text-lg">No orders yet. Start creating orders!</p>
          </div>
        )}
      </div>
    </div>
  );
}
