import React, { useState } from 'react';
import { InventoryItem } from '../App';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Banknote,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  serverTimestamp,
  increment 
} from 'firebase/firestore';
import { db } from '../firebase';
import { User } from 'firebase/auth';
import { cn } from '../lib/utils';

interface POSProps {
  inventory: InventoryItem[];
  user: User;
}

interface CartItem extends InventoryItem {
  cartQuantity: number;
}

export default function POS({ inventory, user }: POSProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const filteredItems = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) && item.quantity > 0
  );

  const addToCart = (item: InventoryItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        if (existing.cartQuantity >= item.quantity) return prev;
        return prev.map(i => i.id === item.id ? { ...i, cartQuantity: i.cartQuantity + 1 } : i);
      }
      return [...prev, { ...item, cartQuantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = Math.max(1, Math.min(i.quantity, i.cartQuantity + delta));
        return { ...i, cartQuantity: newQty };
      }
      return i;
    }));
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.cartQuantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);

    try {
      // 1. Create Sale Record
      const saleData = {
        items: cart.map(item => ({
          itemId: item.id,
          name: item.name,
          quantity: item.cartQuantity,
          price: item.price
        })),
        totalAmount: total,
        timestamp: serverTimestamp(),
        cashierId: user.uid,
        cashierName: user.displayName || 'Staff'
      };

      await addDoc(collection(db, 'sales'), saleData);

      // 2. Update Inventory (Decrement stock)
      for (const item of cart) {
        await updateDoc(doc(db, 'inventory', item.id), {
          quantity: increment(-item.cartQuantity)
        });
      }

      setCart([]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Checkout error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-160px)]">
      {/* Product Selection */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8E9299]" />
          <input 
            type="text" 
            placeholder="Search items to add..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-[#E4E3E0] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 transition-all shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 gap-4 pr-2">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => addToCart(item)}
              className="bg-white p-6 rounded-[24px] border border-[#E4E3E0] shadow-sm hover:shadow-md hover:border-[#5A5A40]/30 transition-all text-left group"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="px-3 py-1 bg-[#F5F5F0] text-[#8E9299] text-[10px] font-bold uppercase tracking-wider rounded-full">
                  {item.category}
                </span>
                <span className="text-xs font-medium text-[#8E9299]">Stock: {item.quantity}</span>
              </div>
              <h3 className="font-serif font-medium text-[#141414] text-lg mb-1 group-hover:text-[#5A5A40] transition-colors">{item.name}</h3>
              <p className="text-xl font-bold text-[#141414]">${item.price.toFixed(2)}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Cart / Checkout */}
      <div className="w-full lg:w-96 bg-white rounded-[32px] border border-[#E4E3E0] shadow-sm flex flex-col overflow-hidden">
        <div className="p-8 border-b border-[#E4E3E0]">
          <h2 className="text-xl font-serif font-medium text-[#141414]">Current Order</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length > 0 ? (
            cart.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 bg-[#F5F5F0] rounded-2xl">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#141414] truncate">{item.name}</p>
                  <p className="text-sm text-[#8E9299]">${(item.price * item.cartQuantity).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-3 bg-white rounded-xl p-1 border border-[#E4E3E0]">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-[#F5F5F0] rounded-lg transition-colors">
                    <Minus className="w-4 h-4 text-[#141414]" />
                  </button>
                  <span className="w-6 text-center font-bold text-sm">{item.cartQuantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-[#F5F5F0] rounded-lg transition-colors">
                    <Plus className="w-4 h-4 text-[#141414]" />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-2 text-[#8E9299] hover:text-red-600 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-[#F5F5F0] rounded-full flex items-center justify-center mb-4">
                <ShoppingCart className="w-8 h-8 text-[#8E9299]" />
              </div>
              <p className="text-[#8E9299]">Your cart is empty.<br />Add items to start an order.</p>
            </div>
          )}
        </div>

        <div className="p-8 bg-[#F5F5F0] border-t border-[#E4E3E0] space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-[#8E9299]">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#8E9299]">
              <span>Tax (0%)</span>
              <span>$0.00</span>
            </div>
            <div className="flex justify-between text-2xl font-bold text-[#141414] pt-2">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              disabled={cart.length === 0 || loading}
              onClick={handleCheckout}
              className="col-span-2 bg-[#5A5A40] text-white py-4 rounded-2xl font-medium hover:bg-[#4A4A30] transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-[#5A5A40]/20"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : success ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Order Placed
                </>
              ) : (
                <>
                  <Banknote className="w-5 h-5" />
                  Complete Order
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { ShoppingCart } from 'lucide-react';
