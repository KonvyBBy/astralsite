import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';

interface Product {
  id: string;
  name: string;
  description: string;
  image_url: string;
  category: string;
  status: 'online' | 'offline';
  variants?: Array<{
    id: string;
    name: string;
    price: number;
  }>;
}

export default function TrendingProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();

    // Subscribe to real-time product updates
    const channel = supabase
      .channel('trending-products')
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
      const { data, error } = await supabase
        .from('products')
        .select('*, product_variants(*)')
        .eq('status', 'online')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedProducts = (data || []).map(p => ({
        ...p,
        variants: p.product_variants || []
      }));

      setProducts(formattedProducts);

      // Extract unique categories
      const uniqueCategories = [...new Set(formattedProducts.map(p => p.category).filter(Boolean))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
  };

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  if (loading) {
    return (
      <section className="relative py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-4xl md:text-5xl font-bold">Trending Products</h2>
          </div>
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading products...</p>
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="relative py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-4xl md:text-5xl font-bold">Trending Products</h2>
          </div>
          <div className="text-center py-12">
            <i className="ri-box-3-line text-6xl text-gray-600 mb-4"></i>
            <p className="text-gray-400">No products available yet</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-24 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <h2 className="text-4xl md:text-5xl font-bold">Trending Products</h2>
          
          {/* Category Tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-300 whitespace-nowrap cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-lg shadow-purple-500/25'
                  : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:text-white hover:border-white/20'
              }`}
            >
              All Products
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2.5 rounded-full font-medium text-sm transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-lg shadow-purple-500/25'
                    : 'bg-white/[0.05] border border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Products grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <i className="ri-box-3-line text-6xl text-gray-600 mb-4"></i>
            <p className="text-gray-400">No products in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-product-shop>
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => handleProductClick(product.id)}
                className="group relative backdrop-blur-xl bg-white/[0.02] border border-white/[0.08] rounded-2xl overflow-hidden hover:border-[#A855F7]/40 transition-all duration-500 hover:scale-[1.02] cursor-pointer"
                style={{
                  boxShadow: '0 4px 24px rgba(0,0,0,0.4)'
                }}
              >
                {/* Product image area with gradient overlay */}
                <div className="relative h-56 overflow-hidden">
                  <img 
                    src={product.image_url} 
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  
                  {/* Status badge - top right */}
                  <div className="absolute top-4 right-4">
                    <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md ${
                      product.status === 'online' ? 'bg-green-500/30 border border-green-400/50 text-green-300' :
                      'bg-red-500/30 border border-red-400/50 text-red-300'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        product.status === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                      }`}></span>
                      {product.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Category badge - top left */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md bg-white/10 border border-white/20 text-white">
                      {product.category}
                    </span>
                  </div>
                </div>

                {/* Product info */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-[#A855F7] group-hover:to-[#EC4899] group-hover:bg-clip-text transition-all duration-300">
                    {product.name}
                  </h3>

                  <p className="text-gray-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Price and CTA */}
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Starting from</div>
                      <div className="text-2xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                        ${product.variants?.[0]?.price || 0}
                      </div>
                    </div>

                    <button 
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white text-sm font-bold hover:shadow-lg hover:shadow-[#A855F7]/50 transition-all duration-300 whitespace-nowrap group-hover:scale-105"
                    >
                      View Details →
                    </button>
                  </div>
                </div>

                {/* Hover glow effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                     style={{
                       boxShadow: 'inset 0 0 80px rgba(168,85,247,0.15)'
                     }}>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
