import { useState, useEffect } from 'react';
import Navbar from '../home/components/Navbar';

interface Product {
  id: string;
  name: string;
  category: string;
  status: 'online' | 'offline' | 'maintenance';
}

export default function StatusPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    const stored = localStorage.getItem('astral_products');
    if (stored) {
      setProducts(JSON.parse(stored));
    }
    setLastUpdate(new Date().toLocaleString());
  }, []);

  const onlineCount = products.filter(p => p.status === 'online').length;
  const offlineCount = products.filter(p => p.status === 'offline').length;
  const maintenanceCount = products.filter(p => p.status === 'maintenance').length;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return 'ri-checkbox-circle-fill';
      case 'offline':
        return 'ri-close-circle-fill';
      case 'maintenance':
        return 'ri-tools-fill';
      default:
        return 'ri-question-fill';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'text-green-400';
      case 'offline':
        return 'text-red-400';
      case 'maintenance':
        return 'text-yellow-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500/20 border-green-500/30';
      case 'offline':
        return 'bg-red-500/20 border-red-500/30';
      case 'maintenance':
        return 'bg-yellow-500/20 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Service <span className="bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">Status</span>
            </h1>
            <p className="text-gray-400 text-lg">Real-time status of all our products and services</p>
          </div>

          {/* Overall Status */}
          <div className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 flex items-center justify-center bg-green-500/20 border border-green-500/30 rounded-full">
                  <i className="ri-checkbox-circle-fill text-2xl text-green-400"></i>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">All Systems Operational</h2>
                  <p className="text-sm text-gray-400">Last updated: {lastUpdate}</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setLastUpdate(new Date().toLocaleString());
                  const stored = localStorage.getItem('astral_products');
                  if (stored) setProducts(JSON.parse(stored));
                }}
                className="px-6 py-3 bg-white/[0.06] border border-white/10 rounded-full font-semibold hover:bg-white/[0.08] transition-all whitespace-nowrap cursor-pointer"
              >
                <i className="ri-refresh-line mr-2"></i>
                Refresh
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center bg-green-500/20 rounded-full">
                    <i className="ri-checkbox-circle-line text-xl text-green-400"></i>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400">{onlineCount}</div>
                    <div className="text-sm text-gray-400">Online</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center bg-red-500/20 rounded-full">
                    <i className="ri-close-circle-line text-xl text-red-400"></i>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-400">{offlineCount}</div>
                    <div className="text-sm text-gray-400">Offline</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center bg-yellow-500/20 rounded-full">
                    <i className="ri-tools-line text-xl text-yellow-400"></i>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">{maintenanceCount}</div>
                    <div className="text-sm text-gray-400">Maintenance</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Status List */}
          <div className="space-y-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 flex items-center justify-center ${getStatusBg(product.status)} border rounded-full`}>
                      <i className={`${getStatusIcon(product.status)} text-2xl ${getStatusColor(product.status)}`}></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{product.name}</h3>
                      <p className="text-sm text-gray-400">{product.category}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`flex items-center gap-2 px-4 py-2 ${getStatusBg(product.status)} border rounded-full font-semibold whitespace-nowrap`}>
                      <span className={`w-2 h-2 rounded-full animate-pulse ${
                        product.status === 'online' ? 'bg-green-400' :
                        product.status === 'offline' ? 'bg-red-400' :
                        'bg-yellow-400'
                      }`}></span>
                      <span className={getStatusColor(product.status)}>
                        {product.status === 'online' ? 'ONLINE' :
                         product.status === 'offline' ? 'OFFLINE' :
                         'MAINTENANCE'}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {products.length === 0 && (
            <div className="text-center py-24">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center bg-white/[0.04] border border-white/10 rounded-full">
                <i className="ri-server-line text-4xl text-gray-500"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">No products available</h3>
              <p className="text-gray-400">Products will appear here once added</p>
            </div>
          )}

          {/* Status Legend */}
          <div className="mt-12 backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Status Legend</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-green-500/20 border border-green-500/30 rounded-full">
                  <i className="ri-checkbox-circle-fill text-green-400"></i>
                </div>
                <div>
                  <div className="font-semibold text-white">Online</div>
                  <div className="text-xs text-gray-400">Service is fully operational</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-red-500/20 border border-red-500/30 rounded-full">
                  <i className="ri-close-circle-fill text-red-400"></i>
                </div>
                <div>
                  <div className="font-semibold text-white">Offline</div>
                  <div className="text-xs text-gray-400">Service is currently unavailable</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center bg-yellow-500/20 border border-yellow-500/30 rounded-full">
                  <i className="ri-tools-fill text-yellow-400"></i>
                </div>
                <div>
                  <div className="font-semibold text-white">Maintenance</div>
                  <div className="text-xs text-gray-400">Service is under maintenance</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
