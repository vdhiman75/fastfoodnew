import React from 'react';
import { InventoryItem, Sale } from '../App';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface DashboardProps {
  inventory: InventoryItem[];
  sales: Sale[];
}

export default function Dashboard({ inventory, sales }: DashboardProps) {
  const totalSales = sales.reduce((acc, sale) => acc + sale.totalAmount, 0);
  const lowStockItems = inventory.filter(item => item.quantity <= item.minStockLevel);
  const todaySales = sales.filter(sale => {
    const today = new Date();
    const saleDate = sale.timestamp.toDate();
    return saleDate.getDate() === today.getDate() &&
           saleDate.getMonth() === today.getMonth() &&
           saleDate.getFullYear() === today.getFullYear();
  });
  const todayTotal = todaySales.reduce((acc, sale) => acc + sale.totalAmount, 0);

  const stats = [
    { 
      label: "Today's Sales", 
      value: `$${todayTotal.toFixed(2)}`, 
      icon: DollarSign, 
      color: "bg-blue-500",
      trend: "+12%",
      trendUp: true
    },
    { 
      label: "Total Revenue", 
      value: `$${totalSales.toFixed(2)}`, 
      icon: TrendingUp, 
      color: "bg-green-500",
      trend: "+5.4%",
      trendUp: true
    },
    { 
      label: "Inventory Items", 
      value: inventory.length.toString(), 
      icon: Package, 
      color: "bg-purple-500",
      trend: "0%",
      trendUp: true
    },
    { 
      label: "Low Stock Alerts", 
      value: lowStockItems.length.toString(), 
      icon: AlertTriangle, 
      color: "bg-red-500",
      trend: lowStockItems.length > 0 ? "Action needed" : "All good",
      trendUp: lowStockItems.length === 0
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-serif font-medium text-[#141414]">Overview</h1>
        <p className="text-[#8E9299]">Welcome back! Here's what's happening today.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[24px] border border-[#E4E3E0] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className={cn("p-3 rounded-2xl text-white", stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-sm font-medium",
                stat.trendUp ? "text-green-600" : "text-red-600"
              )}>
                {stat.trend}
                {stat.trendUp ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              </div>
            </div>
            <p className="text-[#8E9299] text-sm font-medium mb-1">{stat.label}</p>
            <h3 className="text-2xl font-bold text-[#141414]">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Sales */}
        <div className="bg-white rounded-[32px] border border-[#E4E3E0] shadow-sm overflow-hidden">
          <div className="p-8 border-bottom border-[#E4E3E0] flex items-center justify-between">
            <h2 className="text-xl font-serif font-medium text-[#141414]">Recent Sales</h2>
            <button className="text-sm font-medium text-[#5A5A40] hover:underline">View all</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F5F5F0] text-[#8E9299] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-8 py-4 font-semibold">Time</th>
                  <th className="px-8 py-4 font-semibold">Items</th>
                  <th className="px-8 py-4 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E3E0]">
                {sales.slice(0, 5).map((sale) => (
                  <tr key={sale.id} className="hover:bg-[#F5F5F0]/50 transition-colors">
                    <td className="px-8 py-4 text-sm text-[#141414]">
                      {format(sale.timestamp.toDate(), 'HH:mm')}
                    </td>
                    <td className="px-8 py-4 text-sm text-[#8E9299]">
                      {sale.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                    </td>
                    <td className="px-8 py-4 text-sm font-bold text-[#141414]">
                      ${sale.totalAmount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white rounded-[32px] border border-[#E4E3E0] shadow-sm overflow-hidden">
          <div className="p-8 border-bottom border-[#E4E3E0] flex items-center justify-between">
            <h2 className="text-xl font-serif font-medium text-[#141414]">Low Stock Alerts</h2>
            <button className="text-sm font-medium text-[#5A5A40] hover:underline">Manage</button>
          </div>
          <div className="p-8 space-y-4">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-red-50 rounded-2xl border border-red-100">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-red-100 rounded-xl text-red-600">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-[#141414]">{item.name}</p>
                      <p className="text-xs text-red-600">Only {item.quantity} {item.unit} left</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#8E9299]">Min: {item.minStockLevel} {item.unit}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-[#8E9299]">All items are well-stocked!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { cn } from '../lib/utils';
