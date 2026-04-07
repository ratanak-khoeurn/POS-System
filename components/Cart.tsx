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

interface CartProps {
  onCartCountChange?: (count: number) => void;
}

export default function Cart({ onCartCountChange }: CartProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadCart();
    loadProducts();
  }, []);

  const loadCart = () => {
    const saved = localStorage.getItem('cart');
    if (saved) {
      const items = JSON.parse(saved);
      setCartItems(items);
      onCartCountChange?.(items.length);
    }
  };

  const loadProducts = () => {
    const saved = localStorage.getItem('products');
    if (saved) {
      setProducts(JSON.parse(saved));
    }
  };

  const saveCart = (items: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(items));
    setCartItems(items);
    onCartCountChange?.(items.length);
  };

  const handleAddToCart = () => {
    if (!selectedProduct || quantity < 1) {
      alert('Please select a product and quantity');
      return;
    }

    const product = products.find((p) => p.id === selectedProduct);
    if (!product) return;

    const existingItem = cartItems.find((item) => item.productId === selectedProduct);
    let newItems: CartItem[];

    if (existingItem) {
      newItems = cartItems.map((item) =>
        item.productId === selectedProduct
          ? {
              ...item,
              quantity: item.quantity + quantity,
              total: (item.quantity + quantity) * item.price,
            }
          : item
      );
    } else {
      newItems = [
        ...cartItems,
        {
          id: Date.now().toString(),
          productId: selectedProduct,
          name: product.name,
          price: product.price,
          quantity,
          total: product.price * quantity,
        },
      ];
    }

    saveCart(newItems);
    setSelectedProduct('');
    setQuantity(1);
  };

  const handleUpdateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveItem(id);
      return;
    }

    const newItems = cartItems.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: newQuantity,
            total: newQuantity * item.price,
          }
        : item
    );

    saveCart(newItems);
  };

  const handleRemoveItem = (id: string) => {
    const newItems = cartItems.filter((item) => item.id !== id);
    saveCart(newItems);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Cart is empty');
      return;
    }

    const total = cartItems.reduce((sum, item) => sum + item.total, 0);
    const order: Order = {
      id: `ORD-${Date.now()}`,
      items: cartItems,
      total,
      timestamp: new Date().toISOString(),
    };

    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    alert(`Order ${order.id} completed successfully!`);
    saveCart([]);
    setSelectedProduct('');
    setQuantity(1);
  };

  const handleClearCart = () => {
    if (confirm('Are you sure you want to clear the cart?')) {
      saveCart([]);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add to Cart Section */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-lg shadow-md p-6 border border-border mb-8">
            <h2 className="text-xl font-bold mb-4">Add Product to Cart</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="flex-1 px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">Select a product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} - ${product.price.toFixed(2)}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                placeholder="Qty"
                className="w-20 px-4 py-2 border border-border rounded-lg bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                onClick={handleAddToCart}
                className="bg-accent text-accent-foreground px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                Add to Cart
              </button>
            </div>
          </div>

          {/* Cart Items */}
          <div className="bg-card rounded-lg shadow-md border border-border overflow-hidden">
            {cartItems.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted border-b border-border">
                      <tr>
                        <th className="text-left px-6 py-3 font-semibold">Product</th>
                        <th className="text-right px-6 py-3 font-semibold">Price</th>
                        <th className="text-center px-6 py-3 font-semibold">Quantity</th>
                        <th className="text-right px-6 py-3 font-semibold">Total</th>
                        <th className="text-center px-6 py-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cartItems.map((item) => (
                        <tr key={item.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <td className="px-6 py-4">{item.name}</td>
                          <td className="px-6 py-4 text-right">${item.price.toFixed(2)}</td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                className="p-1 hover:bg-border rounded"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) =>
                                  handleUpdateQuantity(item.id, Math.max(1, parseInt(e.target.value) || 1))
                                }
                                className="w-12 text-center border border-border rounded px-2 py-1 bg-input text-foreground"
                              />
                              <button
                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                className="p-1 hover:bg-border rounded"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right font-semibold">${item.total.toFixed(2)}</td>
                          <td className="px-6 py-4 text-center">
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg text-red-500 transition-colors"
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-muted border-t border-border p-6">
                  <button
                    onClick={handleClearCart}
                    className="text-red-500 hover:text-red-700 font-semibold text-sm"
                  >
                    Clear Cart
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">Cart is empty. Add products to get started!</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-lg shadow-md p-6 border border-border sticky top-20">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6 pb-6 border-b border-border">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax (10%):</span>
                <span className="font-semibold">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-accent">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cartItems.length === 0}
              className={`w-full py-3 rounded-lg font-semibold transition-opacity ${
                cartItems.length > 0
                  ? 'bg-accent text-accent-foreground hover:opacity-90'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              Complete Order
            </button>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground mb-3">Items in cart: {cartItems.length}</p>
              <div className="bg-muted/50 rounded-lg p-4 text-xs text-muted-foreground space-y-2">
                <p>• Quick checkout process</p>
                <p>• Automatic order tracking</p>
                <p>• Receipt generation</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
