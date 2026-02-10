
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Order {
  id: string;
  product_name: string;
  price: number;
  status: string;
  created_at: string;
  customer_email: string;
}

interface Product {
  id: string;
  name: string;
  status: string;
}

interface SupportTicket {
  id: string;
  status: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeProducts: 0,
    supportTickets: 0,
    completedOrders: 0,
    pendingOrders: 0
  });
  const [recentActivity, setRecentActivity] = useState<Array<{
    icon: string;
    text: string;
    time: string;
    color: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();

    // Subscribe to real-time updates
    const ordersChannel = supabase
      .channel('dashboard-orders')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders'
      }, () => {
        loadDashboardData();
      })
      .subscribe();

    const productsChannel = supabase
      .channel('dashboard-products')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        loadDashboardData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(productsChannel);
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load orders from Supabase
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Load products from Supabase
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*');

      if (productsError) throw productsError;

      // Load support tickets from Supabase
      const { data: ticketsData, error: ticketsError } = await supabase
        .from('support_tickets')
        .select('*');

      // Don't throw error if support_tickets doesn't exist
      const tickets: SupportTicket[] = ticketsData || [];

      const orders: Order[] = ordersData || [];
      const products: Product[] = productsData || [];

      // Calculate stats
      const completedOrders = orders.filter(o => o.status === 'completed');
      const pendingOrders = orders.filter(o => o.status === 'pending');
      const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.price), 0);
      const activeProducts = products.filter(p => p.status === 'online').length;
      const openTickets = tickets.filter(t => t.status !== 'completed').length;

      setStats({
        totalRevenue,
        totalOrders: orders.length,
        activeProducts,
        supportTickets: openTickets,
        completedOrders: completedOrders.length,
        pendingOrders: pendingOrders.length
      });

      // Build recent activity from real data
      const activities: Array<{ icon: string; text: string; time: string; color: string; timestamp: number }> = [];

      // Add recent orders
      orders.slice(0, 5).forEach(order => {
        activities.push({
          icon: 'ri-shopping-cart-line',
          text: `Order from ${order.customer_email} - $${Number(order.price).toFixed(2)} (${order.status})`,
          time: new Date(order.created_at).toLocaleString(),
          color: order.status === 'completed' ? 'text-green-400' : order.status === 'pending' ? 'text-yellow-400' : 'text-red-400',
          timestamp: new Date(order.created_at).getTime()
        });
      });

      // Sort by timestamp and take latest 5
      activities.sort((a, b) => b.timestamp - a.timestamp);
      setRecentActivity(activities.slice(0, 5).map(({ icon, text, time, color }) => ({ icon, text, time, color })));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsDisplay = [
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      change: `${stats.completedOrders} completed`,
      icon: 'ri-money-dollar-circle-line',
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders.toString(),
      change: `${stats.pendingOrders} pending`,
      icon: 'ri-shopping-cart-line',
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: 'Active Products',
      value: stats.activeProducts.toString(),
      change: 'online',
      icon: 'ri-box-3-line',
      color: 'from-cyan-500 to-teal-500',
    },
    {
      title: 'Support Tickets',
      value: stats.supportTickets.toString(),
      change: 'open',
      icon: 'ri-customer-service-line',
      color: 'from-orange-500 to-red-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Dashboard Overview</h2>
        <p className="text-gray-400">Welcome back! Here's what's happening with your store.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsDisplay.map((stat, index) => (
          <div
            key={index}
            className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center`}>
                <i className={`${stat.icon} text-2xl text-white`}></i>
              </div>
              <span className="text-sm font-semibold text-gray-400">
                {stat.change}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stat.value}</h3>
            <p className="text-sm text-gray-400">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
        <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center gap-3 p-4 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl transition-all cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <i className="ri-add-line text-xl text-white"></i>
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Add Product</p>
              <p className="text-xs text-gray-400">Create new product</p>
            </div>
          </button>
          <button className="flex items-center gap-3 p-4 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl transition-all cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-lg flex items-center justify-center">
              <i className="ri-file-list-line text-xl text-white"></i>
            </div>
            <div className="text-left">
              <p className="text-white font-medium">View Orders</p>
              <p className="text-xs text-gray-400">{stats.pendingOrders} pending</p>
            </div>
          </button>
          <button className="flex items-center gap-3 p-4 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl transition-all cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <i className="ri-customer-service-line text-xl text-white"></i>
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Support</p>
              <p className="text-xs text-gray-400">{stats.supportTickets} open tickets</p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-3 bg-white/[0.02] rounded-xl">
                <div className={`w-10 h-10 bg-white/[0.05] rounded-lg flex items-center justify-center ${activity.color}`}>
                  <i className={`${activity.icon} text-lg`}></i>
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm">{activity.text}</p>
                  <p className="text-gray-400 text-xs">{activity.time}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <i className="ri-inbox-line text-4xl mb-2"></i>
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
