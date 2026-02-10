import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Order } from '../../lib/supabase';

export default function CustomerPanelPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    loadOrders();

    // Subscribe to real-time order updates
    const channel = supabase
      .channel('customer-orders')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders',
        filter: `user_id=eq.${user.id}`
      }, () => {
        loadOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, navigate]);

  const loadOrders = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 border-green-500/30 text-green-400';
      case 'pending':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      case 'cancelled':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      default:
        return 'bg-gray-500/10 border-gray-500/30 text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return 'ri-checkbox-circle-line';
      case 'pending':
        return 'ri-time-line';
      case 'cancelled':
        return 'ri-close-circle-line';
      default:
        return 'ri-question-line';
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0a0a1a]/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="w-10 h-10 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                <i className="ri-arrow-left-line text-xl"></i>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">My Account</h1>
                <p className="text-sm text-gray-400">Welcome back, {user.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white rounded-xl transition-all duration-300 flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <i className="ri-logout-box-line"></i>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Account Info */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8">
          <h2 className="text-xl font-bold text-white mb-6">Account Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Name</label>
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <p className="text-white">{user.name}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Email</label>
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <p className="text-white">{user.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Order History</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-400">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <i className="ri-shopping-bag-line text-6xl text-gray-600 mb-4"></i>
              <p className="text-gray-400 mb-6">No orders yet</p>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <i className="ri-shopping-bag-line"></i>
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
                  {/* Order Header */}
                  <div className="flex items-start justify-between mb-4 pb-4 border-b border-white/10">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Order ID</p>
                      <p className="text-white font-mono font-semibold">{order.id}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${getStatusColor(order.status)}`}>
                      <i className={`${getStatusIcon(order.status)}`}></i>
                      <span className="font-semibold text-sm uppercase">{order.status}</span>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-white font-medium">{order.product_name}</p>
                        <p className="text-sm text-gray-400">Variant: {order.variant_name}</p>
                        <p className="text-sm text-gray-500">Quantity: 1</p>
                      </div>
                      <p className="text-white font-semibold">${order.price.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between pt-4 border-t border-white/10 mb-4">
                    <span className="text-gray-400">Total</span>
                    <span className="text-xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                      ${order.price.toFixed(2)}
                    </span>
                  </div>

                  {/* Delivery License */}
                  {order.status === 'completed' && order.license_key && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <i className="ri-key-line text-green-400"></i>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-green-400 font-semibold mb-2">Your License Key</h4>
                          <div className="bg-black/20 rounded-lg p-3 mb-3">
                            <p className="text-white font-mono text-sm break-all">{order.license_key}</p>
                          </div>
                          {order.guide_loader_link && (
                            <a
                              href={order.guide_loader_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-green-400 text-sm font-medium transition-all cursor-pointer whitespace-nowrap"
                            >
                              <i className="ri-download-line"></i>
                              Download Guide/Loader
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Processing Message */}
                  {order.status === 'pending' && (
                    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <i className="ri-time-line text-yellow-400"></i>
                        </div>
                        <div>
                          <h4 className="text-yellow-400 font-semibold mb-1">Order Processing</h4>
                          <p className="text-sm text-gray-300">Complete your payment on Shopify. Your license key will be delivered automatically after payment.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cancelled Message */}
                  {order.status === 'cancelled' && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <i className="ri-close-circle-line text-red-400"></i>
                        </div>
                        <div>
                          <h4 className="text-red-400 font-semibold mb-1">Order Cancelled</h4>
                          <p className="text-sm text-gray-300">This order has been cancelled. Please contact support if you have any questions.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
