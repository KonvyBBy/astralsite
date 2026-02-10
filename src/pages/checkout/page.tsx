import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Order } from '../../lib/supabase';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    // Redirect if not logged in
    if (!user) {
      navigate('/');
      return;
    }

    const orderId = searchParams.get('orderId');
    if (orderId) {
      loadOrder(orderId);
      
      // Subscribe to real-time order updates
      const channel = supabase
        .channel(`order-${orderId}`)
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`
        }, (payload) => {
          setOrder(payload.new as Order);
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      navigate('/');
    }
  }, [user, navigate, searchParams]);

  const loadOrder = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setOrder(data);
      } else {
        navigate('/');
      }
    } catch (error) {
      console.error('Error loading order:', error);
      navigate('/');
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading order...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a] py-20 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-check-line text-4xl text-white"></i>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-400">
            {order.status === 'completed' ? 'Your order has been completed' : 'Your order is being processed'}
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-6">
          {/* Order ID and Status */}
          <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/10">
            <div>
              <p className="text-sm text-gray-400 mb-1">Order ID</p>
              <p className="text-xl font-bold text-white font-mono">{order.id}</p>
            </div>
            <div className={`px-4 py-2 rounded-full border ${
              order.status === 'completed' ? 'bg-green-500/10 border-green-500/30' :
              order.status === 'cancelled' ? 'bg-red-500/10 border-red-500/30' :
              'bg-yellow-500/10 border-yellow-500/30'
            }`}>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full animate-pulse ${
                  order.status === 'completed' ? 'bg-green-500' :
                  order.status === 'cancelled' ? 'bg-red-500' :
                  'bg-yellow-500'
                }`}></div>
                <span className={`font-semibold text-sm uppercase ${
                  order.status === 'completed' ? 'text-green-500' :
                  order.status === 'cancelled' ? 'text-red-500' :
                  'text-yellow-500'
                }`}>{order.status}</span>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="mb-6 pb-6 border-b border-white/10">
            <h3 className="text-lg font-semibold text-white mb-3">Customer Information</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-300">
                <i className="ri-user-line text-purple-400"></i>
                <span>{user?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <i className="ri-mail-line text-purple-400"></i>
                <span>{order.customer_email}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <i className="ri-calendar-line text-purple-400"></i>
                <span>{new Date(order.created_at).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">Order Items</h3>
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-1">{order.product_name}</h4>
                  <p className="text-sm text-gray-400 mb-2">Variant: {order.variant_name}</p>
                  <p className="text-sm text-gray-500">Quantity: 1</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">${order.price.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-center justify-between pt-6 border-t border-white/10">
            <span className="text-lg font-semibold text-white">Total Amount</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
              ${order.price.toFixed(2)}
            </span>
          </div>

          {/* License Key Display */}
          {order.status === 'completed' && order.license_key && (
            <div className="mt-6 bg-green-500/10 border border-green-500/30 rounded-xl p-4">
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
        </div>

        {/* Info Box */}
        <div className="bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6 mb-6">
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="ri-information-line text-purple-400 text-xl"></i>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">What happens next?</h4>
              {order.status === 'completed' ? (
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-green-400 mt-0.5"></i>
                    <span>Your order has been completed successfully</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-green-400 mt-0.5"></i>
                    <span>Your license key is displayed above</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-green-400 mt-0.5"></i>
                    <span>You can access your order anytime in the Customer Panel</span>
                  </li>
                </ul>
              ) : (
                <ul className="space-y-2 text-sm text-gray-300">
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-purple-400 mt-0.5"></i>
                    <span>Complete your payment on Shopify</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-purple-400 mt-0.5"></i>
                    <span>Your license key will be delivered automatically after payment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <i className="ri-checkbox-circle-line text-purple-400 mt-0.5"></i>
                    <span>This page will update automatically when your order is completed</span>
                  </li>
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/customer-panel')}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i className="ri-dashboard-line"></i>
            View in Customer Panel
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 px-6 py-3 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <i className="ri-home-line"></i>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
