import { useState, useEffect, useRef } from 'react';
import type { Product, ProductVariant } from './ProductManagement';

interface ProductFormProps {
  product: Product | null;
  onSave: (product: Product | Omit<Product, 'id'>) => void;
  onCancel: () => void;
}

export default function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    image: '',
    status: 'online' as 'online' | 'offline' | 'maintenance',
    category: '',
    popular: false,
    inStock: true
  });

  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        status: product.status,
        category: product.category,
        popular: product.popular,
        inStock: product.inStock
      });
      setImagePreview(product.image);
      setVariants(product.variants.map(v => ({
        ...v,
        deliveryLicenses: v.deliveryLicenses || [],
        guideLoaderLink: v.guideLoaderLink || ''
      })));
    }
  }, [product]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors({ ...errors, image: 'Please upload an image file' });
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, image: 'Image must be less than 5MB' });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, image: base64String });
        setImagePreview(base64String);
        setErrors({ ...errors, image: '' });
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.price <= 0) newErrors.price = 'Price must be greater than 0';
    if (!formData.image) newErrors.image = 'Product image is required';
    if (!formData.category.trim()) newErrors.category = 'Category is required';
    if (variants.length === 0) newErrors.variants = 'At least one variant is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const productData = {
      ...formData,
      variants
    };

    if (product) {
      onSave({ ...productData, id: product.id });
    } else {
      onSave(productData);
    }
  };

  const handleAddVariant = () => {
    setVariants([
      ...variants,
      {
        id: Date.now().toString(),
        name: '',
        price: 0,
        features: [],
        deliveryLicenses: []
      }
    ]);
  };

  const handleRemoveVariant = (id: string) => {
    setVariants(variants.filter(v => v.id !== id));
  };

  const handleVariantChange = (id: string, field: keyof ProductVariant, value: string | number | string[]) => {
    setVariants(variants.map(v => 
      v.id === id ? { ...v, [field]: value } : v
    ));
  };

  const handleVariantFeatureChange = (variantId: string, index: number, value: string) => {
    setVariants(variants.map(v => {
      if (v.id === variantId) {
        const newFeatures = [...v.features];
        newFeatures[index] = value;
        return { ...v, features: newFeatures };
      }
      return v;
    }));
  };

  const handleAddVariantFeature = (variantId: string) => {
    setVariants(variants.map(v => 
      v.id === variantId ? { ...v, features: [...v.features, ''] } : v
    ));
  };

  const handleRemoveVariantFeature = (variantId: string, index: number) => {
    setVariants(variants.map(v => {
      if (v.id === variantId) {
        return { ...v, features: v.features.filter((_, i) => i !== index) };
      }
      return v;
    }));
  };

  const handleDeliveryLicensesChange = (variantId: string, value: string) => {
    // Split by newlines and filter empty lines
    const licenses = value.split('\n').filter(line => line.trim() !== '');
    setVariants(variants.map(v => 
      v.id === variantId ? { ...v, deliveryLicenses: licenses } : v
    ));
  };

  const addVariant = () => {
    setVariants([...variants, {
      id: crypto.randomUUID(),
      name: '',
      price: 0,
      features: [],
      license_keys: [],
      shopify_variant_id: '',
      deliveryLicenses: [],
      guideLoaderLink: ''
    }]);
  };

  const removeVariant = (id: string) => {
    setVariants(variants.filter(v => v.id !== id));
  };

  const updateVariant = (id: string, field: keyof ProductVariant, value: string | number | string[]) => {
    setVariants(variants.map(v => 
      v.id === id ? { ...v, [field]: value } : v
    ));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            {product ? 'Update product information' : 'Fill in the details below'}
          </p>
        </div>
        <button
          onClick={onCancel}
          className="px-6 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white rounded-full transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
        >
          <i className="ri-arrow-left-line"></i>
          Back to List
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Basic Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                placeholder="e.g., Fortnite Premium"
              />
              {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category *
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                placeholder="e.g., Fortnite, Call of Duty"
              />
              {errors.category && <p className="mt-1 text-sm text-red-400">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Starting Price * ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                placeholder="29.99"
              />
              {errors.price && <p className="mt-1 text-sm text-red-400">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all cursor-pointer"
              >
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Features *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none"
                placeholder="Enter product features and description"
              />
              {errors.description && <p className="mt-1 text-sm text-red-400">{errors.description}</p>}
            </div>

            {/* Image Upload */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Product Image *
              </label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-3 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 border-dashed rounded-xl text-white transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="ri-upload-cloud-line text-xl"></i>
                    <span>{imagePreview ? 'Change Image' : 'Upload Image'}</span>
                  </button>
                  <p className="mt-2 text-xs text-gray-500">Supported: JPG, PNG, GIF, WebP (Max 5MB)</p>
                  {errors.image && <p className="mt-1 text-sm text-red-400">{errors.image}</p>}
                </div>
                
                {/* Image Preview */}
                {imagePreview && (
                  <div className="w-32 h-24 rounded-xl overflow-hidden border border-white/10 flex-shrink-0">
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.popular}
                  onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                  className="w-4 h-4 rounded border-white/10 bg-white/[0.05] text-purple-500 focus:ring-purple-500/50 cursor-pointer"
                />
                <span className="text-sm text-gray-300">Mark as Popular</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.inStock}
                  onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                  className="w-4 h-4 rounded border-white/10 bg-white/[0.05] text-purple-500 focus:ring-purple-500/50 cursor-pointer"
                />
                <span className="text-sm text-gray-300">In Stock</span>
              </label>
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-white">Product Variants</h3>
              <p className="text-sm text-gray-400 mt-1">Add different pricing tiers with license keys</p>
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 rounded-lg text-purple-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-line"></i>
              Add Variant
            </button>
          </div>

          {errors.variants && <p className="mb-4 text-sm text-red-400">{errors.variants}</p>}

          <div className="space-y-4">
            {variants.map((variant, vIndex) => (
              <div key={variant.id} className="p-4 bg-white/[0.02] border border-white/10 rounded-xl">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-white">Variant {vIndex + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.id)}
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Variant Name
                    </label>
                    <input
                      type="text"
                      value={variant.name}
                      onChange={(e) => updateVariant(variant.id, 'name', e.target.value)}
                      placeholder="e.g., 1 Day, 1 Week, 1 Month"
                      className="w-full px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={variant.price}
                      onChange={(e) => updateVariant(variant.id, 'price', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-full px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Shopify Variant ID
                    </label>
                    <input
                      type="text"
                      value={variant.shopify_variant_id || ''}
                      onChange={(e) => updateVariant(variant.id, 'shopify_variant_id', e.target.value)}
                      placeholder="e.g., 47209706619133"
                      className="w-full px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter the Shopify variant ID for checkout integration
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      License Keys (one per line)
                    </label>
                    <textarea
                      value={(variant.license_keys || []).join('\n')}
                      onChange={(e) => updateVariant(variant.id, 'license_keys', e.target.value.split('\n').filter(k => k.trim()))}
                      placeholder="Enter license keys, one per line"
                      rows={4}
                      className="w-full px-4 py-2 bg-white/[0.05] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 resize-none"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {(variant.license_keys || []).length} keys in stock
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-white rounded-full transition-all duration-300 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 whitespace-nowrap"
          >
            {product ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
