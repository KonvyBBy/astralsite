import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../home/components/Navbar';
import { supabase } from '../../lib/supabase';

interface Product {
  id: string;
  name: string;
  description: string;
  image_url: string;
  category: string;
  status: 'online' | 'offline';
  created_at: string;
  variants?: Array<{
    id: string;
    name: string;
    price: number;
    license_keys: string[];
  }>;
}

export default function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();

    // Subscribe to real-time product updates
    const channel = supabase
      .channel('products-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'products'
      }, () => {
        loadProducts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadProducts = async () => {
    try {
      const { data: productsData, error } = await supabase
        .from('products')
        .select('*, product_variants(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedProducts = (productsData || []).map(p => ({
        ...p,
        variants: p.product_variants || []
      }));

      setProducts(formattedProducts);
      setFilteredProducts(formattedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = [...products];

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (selectedStatus !== 'All') {
      filtered = filtered.filter(p => p.status === selectedStatus.toLowerCase());
    }

    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [selectedCategory, selectedStatus, searchQuery, products]);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              All <span className="bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">Products</span>
            </h1>
            <p className="text-gray-400 text-lg">Browse our complete collection of premium gaming enhancements</p>
          </div>

          {/* Filters */}
          <div className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl p-6 mb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.06] border border-white/10 rounded-full text-white placeholder-gray-500 focus:outline-none focus:border-[#A855F7] transition-colors"
                />
              </div>

              {/* Category Filter */}
              <div className="relative">
                <i className="ri-folder-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.06] border border-white/10 rounded-full text-white focus:outline-none focus:border-[#A855F7] transition-colors appearance-none cursor-pointer"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-[#050512]">{cat}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="relative">
                <i className="ri-signal-tower-line absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/[0.06] border border-white/10 rounded-full text-white focus:outline-none focus:border-[#A855F7] transition-colors appearance-none cursor-pointer"
                >
                  <option value="All" className="bg-[#050512]">All Status</option>
                  <option value="Online" className="bg-[#050512]">Online</option>
                  <option value="Offline" className="bg-[#050512]">Offline</option>
                </select>
              </div>
            </div>

            {/* Results count */}
            <div className="mt-4 text-sm text-gray-400">
              Showing {filteredProducts.length} of {products.length} products
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-product-shop>
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group relative backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl overflow-hidden hover:border-white/20 transition-all duration-300 hover:-translate-y-2 cursor-pointer"
                  style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
                >
                  {/* Product image */}
                  <div className="relative h-64 bg-gradient-to-br from-[#A855F7]/20 to-[#EC4899]/20 overflow-hidden">
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  {/* Product info */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-2xl font-bold text-white">{product.name}</h3>
                      <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                        product.status === 'online' ? 'bg-green-500/20 border border-green-500/30 text-green-400' :
                        'bg-red-500/20 border border-red-500/30 text-red-400'
                      }`}>
                        <span className={`w-2 h-2 rounded-full animate-pulse ${
                          product.status === 'online' ? 'bg-green-400' : 'bg-red-400'
                        }`}></span>
                        {product.status.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-gray-400 text-sm mb-6 line-clamp-2">{product.description}</p>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Starting at</div>
                        <div className="px-4 py-2 bg-white/[0.06] border border-white/10 rounded-full inline-block">
                          <span className="text-2xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                            ${product.variants?.[0]?.price || 0}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${product.id}`);
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-full font-semibold hover:shadow-lg transition-all whitespace-nowrap cursor-pointer"
                        style={{ boxShadow: '0 4px 20px rgba(168,85,247,0.3)' }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  {/* Hover glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                       style={{ boxShadow: 'inset 0 0 60px rgba(168,85,247,0.2)' }}>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-24">
              <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center bg-white/[0.04] border border-white/10 rounded-full">
                <i className="ri-search-line text-4xl text-gray-500"></i>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">No products found</h3>
              <p className="text-gray-400">Try adjusting your filters or search query</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
