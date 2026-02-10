import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface Order {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  variant_name: string;
  price: number;
  customer_email: string;
  status: 'pending' | 'completed' | 'cancelled';
  license_key: string | null;
  guide_loader_link: string | null;
  created_at: string;
  updated_at: string;
}

export default function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();

    // Subscribe to real-time order updates
    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'orders'
      }, () => {
        loadOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOrder = async (orderId: string, variantId: string) => {
    try {
      // Get the variant to access license keys and guide link
      const { data: variant, error: variantError } = await supabase
        .from('product_variants')
        .select('license_keys, guide_loader_link')
        .eq('id', variantId)
        .maybeSingle();

      if (variantError) throw variantError;

      const licenseKeys = variant.license_keys || [];
      
      if (licenseKeys.length === 0) {
        alert('No license keys available in stock for this variant!');
        return;
      }

      // Get the first (top) license key
      const licenseKey = licenseKeys[0];
      const remainingKeys = licenseKeys.slice(1);

      // Update the order with the license key and guide link
      const { error: orderError } = await supabase
        .from('orders')
        .update({
          status: 'completed',
          license_key: licenseKey,
          guide_loader_link: variant.guide_loader_link || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (orderError) throw orderError;

      // Remove the used license key from the variant's stock
      const { error: updateVariantError } = await supabase
        .from('product_variants')
        .update({
          license_keys: remainingKeys
        })
        .eq('id', variantId);

      if (updateVariantError) throw updateVariantError;

      setSelectedOrder(null);
      loadOrders();
      alert(`Order completed! License key delivered: ${licenseKey}`);
    } catch (error) {
      console.error('Error completing order:', error);
      alert('Failed to complete order');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      setSelectedOrder(null);
      loadOrders();
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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

  // Check if order is stuck in pending for more than 30 minutes
  const isStuckPending = (order: Order) => {
    if (order.status !== 'pending') return false;
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    return new Date(order.created_at) < thirtyMinutesAgo;
  };

  // Check if order was auto-completed (has license_key but was completed recently)
  const wasAutoCompleted = (order: Order) => {
    if (order.status !== 'completed' || !order.license_key) return false;
    // If updated within 5 seconds of creation, likely auto-completed by webhook
    const createdTime = new Date(order.created_at).getTime();
    const updatedTime = new Date(order.updated_at).getTime();
    return (updatedTime - createdTime) < 5000;
  };

  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + Number(o.price), 0);

  const stuckPendingCount = orders.filter(isStuckPending).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Order Management</h2>
        <p className="text-gray-400">Manage customer orders and delivery</p>
      </div>

      {/* Stuck Pending Alert */}
      {stuckPendingCount > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <i className="ri-alert-line text-xl text-orange-400"></i>
            </div>
            <div className="flex-1">
              <h4 className="text-orange-400 font-semibold mb-1">
                {stuckPendingCount} Order{stuckPendingCount > 1 ? 's' : ''} Stuck in Pending
              </h4>
              <p className="text-sm text-gray-300">
                Some orders have been pending for more than 30 minutes. They may need manual completion or the customer hasn't completed payment yet.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Orders</p>
              <p className="text-2xl font-bold text-white">{orders.length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
              <i className="ri-shopping-bag-line text-2xl text-purple-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Pending</p>
              <p className="text-2xl font-bold text-yellow-400">
                {orders.filter(o => o.status === 'pending').length}
              </p>
              {stuckPendingCount > 0 && (
                <p className="text-xs text-orange-400 mt-1">
                  {stuckPendingCount} stuck &gt;30min
                </p>
              )}
            </div>
            <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center">
              <i className="ri-time-line text-2xl text-yellow-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Completed</p>
              <p className="text-2xl font-bold text-green-400">
                {orders.filter(o => o.status === 'completed').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
              <i className="ri-checkbox-circle-line text-2xl text-green-400"></i>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-white">
                ${totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
              <i className="ri-money-dollar-circle-line text-2xl text-green-400"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Search by order ID, email, or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-purple-500/20 border border-purple-500/50 text-purple-400'
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:bg-white/[0.08]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400'
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:bg-white/[0.08]'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === 'completed'
                  ? 'bg-green-500/20 border border-green-500/50 text-green-400'
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:bg-white/[0.08]'
              }`}
            >
              Completed
            </button>
            <button
              onClick={() => setStatusFilter('cancelled')}
              className={`px-4 py-2.5 rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === 'cancelled'
                  ? 'bg-red-500/20 border border-red-500/50 text-red-400'
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:bg-white/[0.08]'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12">
            <i className="ri-shopping-bag-line text-6xl text-gray-600 mb-4"></i>
            <p className="text-gray-400">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/[0.03] border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Order ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Product</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <p className="text-white font-mono text-sm">{order.id.slice(0, 8)}...</p>
                        {wasAutoCompleted(order) && (
                          <div className="w-2 h-2 bg-blue-400 rounded-full" title="Auto-completed by webhook"></div>
                        )}
                        {isStuckPending(order) && (
                          <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" title="Stuck in pending"></div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-white text-sm">{order.customer_email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">{order.product_name}</p>
                      <p className="text-gray-500 text-xs">{order.variant_name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-white font-semibold">${Number(order.price).toFixed(2)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                        <i className={`${getStatusIcon(order.status)} text-sm`}></i>
                        <span className="text-xs font-semibold uppercase">{order.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white rounded-lg transition-all duration-300 text-sm whitespace-nowrap cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a1a] border border-white/10 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold text-white">Order Details</h3>
                    {wasAutoCompleted(selectedOrder) && (
                      <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold rounded-full flex items-center gap-1">
                        <i className="ri-flashlight-line"></i>
                        Auto-completed
                      </span>
                    )}
                    {isStuckPending(selectedOrder) && (
                      <span className="px-3 py-1 bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold rounded-full flex items-center gap-1">
                        <i className="ri-alert-line"></i>
                        Stuck &gt;30min
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 font-mono">{selectedOrder.id}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-10 h-10 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${getStatusColor(selectedOrder.status)}`}>
                  <i className={`${getStatusIcon(selectedOrder.status)}`}></i>
                  <span className="font-semibold uppercase">{selectedOrder.status}</span>
                </div>
              </div>

              {/* Customer Info */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Customer</label>
                <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                  <p className="text-white">{selectedOrder.customer_email}</p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Product</label>
                <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-white font-semibold mb-1">{selectedOrder.product_name}</h4>
                      <p className="text-sm text-gray-400 mb-1">Variant: {selectedOrder.variant_name}</p>
                    </div>
                    <p className="text-white font-semibold">${Number(selectedOrder.price).toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Total */}
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-white">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                    ${Number(selectedOrder.price).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* License Key & Guide Link (if completed) */}
              {selectedOrder.status === 'completed' && (
                <>
                  {selectedOrder.license_key && (
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <label className="block text-sm font-medium text-green-400 mb-2">
                        <i className="ri-key-line mr-1"></i>
                        License Key Delivered
                      </label>
                      <p className="text-white font-mono text-sm break-all">{selectedOrder.license_key}</p>
                    </div>
                  )}
                  
                  {selectedOrder.guide_loader_link && (
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                      <label className="block text-sm font-medium text-blue-400 mb-2">
                        <i className="ri-link mr-1"></i>
                        Guide/Loader Link
                      </label>
                      <a 
                        href={selectedOrder.guide_loader_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-sm break-all underline cursor-pointer"
                      >
                        {selectedOrder.guide_loader_link}
                      </a>
                    </div>
                  )}
                </>
              )}

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Created</label>
                  <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3">
                    <p className="text-white text-sm">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Updated</label>
                  <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3">
                    <p className="text-white text-sm">{new Date(selectedOrder.updated_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Actions for pending orders */}
              {selectedOrder.status === 'pending' && (
                <div className="space-y-4 pt-4">
                  <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                    <p className="text-sm text-purple-300">
                      <i className="ri-information-line mr-1"></i>
                      Manual fallback: Click "Complete &amp; Deliver" to grab the top license key from stock and deliver it to the customer. Most orders are auto-completed by the Shopify webhook.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleCompleteOrder(selectedOrder.id, selectedOrder.variant_id)}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-checkbox-circle-line"></i>
                      Complete &amp; Deliver
                    </button>
                    <button
                      onClick={() => handleCancelOrder(selectedOrder.id)}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-full hover:shadow-lg hover:shadow-red-500/50 transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <i className="ri-close-circle-line"></i>
                      Cancel Order
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
