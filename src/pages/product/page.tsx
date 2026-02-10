import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../home/components/Navbar';
import { useAuth } from '../../contexts/AuthContext';
import AuthModal from '../../components/AuthModal';
import { supabase } from '../../lib/supabase';

interface ProductVariant {
  id: string;
  name: string;
  price: number;
  features: string[];
  license_keys: string[];
  shopify_variant_id?: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  image_url: string;
  category: string;
  status: 'online' | 'offline';
  variants: ProductVariant[];
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      // Load product with variants
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (productError) throw productError;
      if (!productData) {
        setLoading(false);
        return;
      }

      // Load variants
      const { data: variantsData, error: variantsError } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', id);

      if (variantsError) throw variantsError;

      const fullProduct = {
        ...productData,
        variants: variantsData || []
      };

      setProduct(fullProduct);
      if (variantsData && variantsData.length > 0) {
        setSelectedVariant(variantsData[0]);
      }

      // Load related products
      const { data: relatedData } = await supabase
        .from('products')
        .select('*, product_variants(*)')
        .eq('category', productData.category)
        .neq('id', id)
        .eq('status', 'online')
        .limit(3);

      if (relatedData) {
        setRelatedProducts(relatedData.map(p => ({
          ...p,
          variants: p.product_variants || []
        })));
      }
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!product || !selectedVariant) return;
    
    // Check if user is authenticated
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    // Check if Shopify variant ID is configured
    if (!selectedVariant.shopify_variant_id) {
      alert('This product is not configured for checkout. Please contact support.');
      return;
    }

    setIsCreatingOrder(true);

    try {
      // Create pending order in Supabase
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          product_id: product.id,
          variant_id: selectedVariant.id,
          product_name: product.name,
          variant_name: selectedVariant.name,
          price: selectedVariant.price,
          customer_email: user.email,
          user_id: user.id,
          status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderId = orderData.id;

      // Build Shopify checkout URL with order ID in note
      const shopifyUrl = 'https://0dgkay-n6.myshopify.com';
      const variantId = selectedVariant.shopify_variant_id;
      const quantity = Math.round(selectedVariant.price * 100);
      const noteText = `OrderID: ${orderId} Product: ${product.name} Duration: ${selectedVariant.name}`;
      const encodedNote = encodeURIComponent(noteText);
      
      const checkoutUrl = `${shopifyUrl}/cart/${variantId}:${quantity}?note=${encodedNote}`;

      // Open Shopify checkout in new tab
      window.open(checkoutUrl, '_blank');

      // Redirect to order status page
      navigate(`/status?orderId=${orderId}`);

    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading product...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center bg-white/[0.04] border border-white/10 rounded-full">
              <i className="ri-box-3-line text-4xl text-gray-500"></i>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Product Not Found</h2>
            <p className="text-gray-400 mb-6">The product you're looking for doesn't exist or has been removed.</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] rounded-full font-semibold hover:shadow-lg transition-all whitespace-nowrap cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentPrice = selectedVariant ? selectedVariant.price : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050512] to-[#06081a]">
      <Navbar />
      
      <div className="pt-32 pb-24 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Back button */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 cursor-pointer"
          >
            <i className="ri-arrow-left-line"></i>
            <span>Back to Products</span>
          </button>

          {/* Product detail */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24">
            {/* Left: Image */}
            <div className="relative backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl overflow-hidden p-8"
                 style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
              <div className="relative h-96 bg-gradient-to-br from-[#A855F7]/20 to-[#EC4899]/20 rounded-2xl overflow-hidden">
                <img 
                  src={product.image_url} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />

                {/* Status indicator */}
                <div className="absolute top-4 right-4">
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 backdrop-blur-sm rounded-full text-xs font-semibold whitespace-nowrap ${
                    product.status === 'online' ? 'bg-green-500/20 border border-green-500/30 text-green-400' :
                    'bg-red-500/20 border border-red-500/30 text-red-400'
                  }`}>
                    <span className={`w-2 h-2 rounded-full animate-pulse ${
                      product.status === 'online' ? 'bg-green-400' : 'bg-red-400'
                    }`}></span>
                    {product.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Info */}
            <div>
              <div className="mb-6">
                <span className="px-3 py-1 bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border border-[#A855F7]/30 rounded-full text-xs font-semibold text-[#A855F7]">
                  {product.category}
                </span>
              </div>

              <h1 className="text-5xl font-bold text-white mb-6">{product.name}</h1>
              
              <p className="text-gray-400 text-lg mb-8 leading-relaxed">{product.description}</p>

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-4">Select Variant</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {product.variants.map((variant) => (
                      <div
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        className={`p-4 backdrop-blur-xl rounded-2xl cursor-pointer transition-all ${
                          selectedVariant?.id === variant.id
                            ? 'bg-gradient-to-r from-[#A855F7]/20 to-[#EC4899]/20 border-2 border-[#A855F7]'
                            : 'bg-white/[0.04] border border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-white">{variant.name}</span>
                          <span className="text-xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                            ${variant.price}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <i className="ri-key-line text-green-400"></i>
                          <span>{variant.license_keys?.length || 0} keys available</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Price and CTA */}
              <div className="backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Price</div>
                    <div className="text-4xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                      ${currentPrice}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500 mb-1">Status</div>
                    <div className={`text-lg font-bold ${
                      product.status === 'online' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {product.status === 'online' ? 'Available Now' : 'Currently Offline'}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  disabled={product.status !== 'online' || !selectedVariant || (selectedVariant?.license_keys?.length || 0) === 0}
                  className={`w-full py-4 rounded-full font-bold transition-all cursor-pointer whitespace-nowrap ${
                    product.status === 'online' && selectedVariant && (selectedVariant?.license_keys?.length || 0) > 0
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/50'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {product.status !== 'online' 
                    ? 'Currently Unavailable' 
                    : !selectedVariant 
                      ? 'Select a Variant'
                      : (selectedVariant?.license_keys?.length || 0) === 0
                        ? 'Out of Stock'
                        : 'Checkout Now'}
                </button>

                <div className="flex items-center justify-center gap-6 mt-6 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <i className="ri-shield-check-line text-green-400"></i>
                    <span>Secure Payment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <i className="ri-flashlight-line text-yellow-400"></i>
                    <span>Instant Delivery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-white mb-8">Related Products</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedProducts.map((relProduct) => (
                  <div
                    key={relProduct.id}
                    onClick={() => navigate(`/product/${relProduct.id}`)}
                    className="group relative backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl overflow-hidden hover:border-white/20 transition-all duration-300 hover:-translate-y-2 cursor-pointer"
                    style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
                  >
                    <div className="relative h-48 bg-gradient-to-br from-[#A855F7]/20 to-[#EC4899]/20 overflow-hidden">
                      <img 
                        src={relProduct.image_url} 
                        alt={relProduct.name}
                        className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050512] via-transparent to-transparent opacity-60"></div>
                    </div>

                    <div className="p-6">
                      <h3 className="text-xl font-bold text-white mb-2">{relProduct.name}</h3>
                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">{relProduct.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] bg-clip-text text-transparent">
                          ${relProduct.variants[0]?.price || 0}
                        </span>
                        <span className="text-sm text-gray-400">View Details →</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        defaultMode="login"
      />
    </div>
  );
}
