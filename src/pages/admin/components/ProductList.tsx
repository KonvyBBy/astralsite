import type { Product } from './ProductManagement';

interface ProductListProps {
  products: Product[];
  onAdd: () => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export default function ProductList({ products, onAdd, onEdit, onDelete }: ProductListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'offline':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'maintenance':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white">All Products</h2>
          <p className="text-sm text-gray-400 mt-1">{products.length} total products</p>
        </div>
        <button
          onClick={onAdd}
          className="px-6 py-2.5 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
        >
          <i className="ri-add-line"></i>
          Add Product
        </button>
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-[#A855F7] to-[#EC4899] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="ri-shopping-bag-3-line text-3xl text-white"></i>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No Products Yet</h3>
          <p className="text-gray-400 text-sm mb-6">Get started by adding your first product</p>
          <button
            onClick={onAdd}
            className="px-6 py-2.5 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <i className="ri-add-line"></i>
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all duration-300"
            >
              <div className="flex gap-6">
                {/* Product Image */}
                <div className="w-32 h-32 flex-shrink-0">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white mb-1">{product.name}</h3>
                      <p className="text-sm text-gray-400 line-clamp-2">{product.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => onEdit(product)}
                        className="w-9 h-9 flex items-center justify-center bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 rounded-lg transition-all duration-300 text-white cursor-pointer"
                        title="Edit"
                      >
                        <i className="ri-edit-line"></i>
                      </button>
                      <button
                        onClick={() => onDelete(product.id)}
                        className="w-9 h-9 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-all duration-300 text-red-400 cursor-pointer"
                        title="Delete"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    {/* Price */}
                    <div className="px-3 py-1.5 bg-white/[0.05] border border-white/10 rounded-lg">
                      <span className="text-sm text-gray-400">Starting at </span>
                      <span className="text-white font-semibold">${product.price}</span>
                    </div>

                    {/* Status */}
                    <div className={`px-3 py-1.5 border rounded-lg flex items-center gap-1.5 ${getStatusColor(product.status)}`}>
                      <div className="w-1.5 h-1.5 rounded-full bg-current"></div>
                      <span className="text-sm font-medium uppercase">{product.status}</span>
                    </div>

                    {/* Category */}
                    <div className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                      <span className="text-sm text-purple-400">{product.category}</span>
                    </div>

                    {/* Tags */}
                    {product.popular && (
                      <div className="px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <span className="text-sm text-yellow-400">Popular</span>
                      </div>
                    )}
                    {product.inStock && (
                      <div className="px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-lg">
                        <span className="text-sm text-green-400">In Stock</span>
                      </div>
                    )}

                    {/* Variants Count */}
                    <div className="px-3 py-1.5 bg-white/[0.05] border border-white/10 rounded-lg">
                      <span className="text-sm text-gray-400">{product.variants.length} variants</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
