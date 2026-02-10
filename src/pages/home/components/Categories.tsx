import { categories } from '../../../mocks/categories';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

interface Product {
  id: string;
  category: string;
}

export default function Categories() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('astral_products');
    if (stored) {
      setProducts(JSON.parse(stored));
    }
  }, []);

  const handleCategoryClick = (categoryName: string) => {
    // Find first product in this category
    const product = products.find(p => p.category.toLowerCase() === categoryName.toLowerCase());
    if (product) {
      navigate(`/product/${product.id}`);
    }
  };

  return (
    <section className="relative py-24 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-bold mb-12">Browse by Category</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category, index) => (
            <div
              key={index}
              onClick={() => handleCategoryClick(category.name)}
              className="group relative h-64 backdrop-blur-xl bg-white/[0.04] border border-white/10 rounded-3xl overflow-hidden hover:border-white/20 transition-all duration-300 hover:-translate-y-2 cursor-pointer"
              style={{
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
              }}
            >
              {/* Background image */}
              <div className="absolute inset-0">
                <img 
                  src={category.image} 
                  alt={category.name}
                  className="w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#A855F7]/40 to-[#EC4899]/40"></div>
              </div>

              {/* Content */}
              <div className="relative h-full p-8 flex flex-col justify-between">
                <div>
                  <h3 className="text-4xl font-bold mb-3">{category.name}</h3>
                  <p className="text-gray-300 text-sm">{category.description}</p>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{category.productCount} Products</span>
                  <div className="w-10 h-10 flex items-center justify-center bg-white/10 backdrop-blur-sm rounded-full group-hover:bg-white/20 transition-colors">
                    <i className="ri-arrow-right-line text-xl"></i>
                  </div>
                </div>
              </div>

              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                   style={{
                     boxShadow: 'inset 0 0 60px rgba(168,85,247,0.3)'
                   }}>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
