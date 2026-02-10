import { useState, useEffect } from 'react';
import ProductList from './ProductList';
import ProductForm from './ProductForm';
import { supabase } from '../../../lib/supabase';

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  features: string[];
  license_keys?: string[]; // Changed from deliveryLicenses
  shopify_variant_id?: string; // Added
  guide_loader_link?: string; // Changed from guideLoaderLink
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string; // Changed from imageUrl to image for consistency
  status: 'online' | 'offline' | 'maintenance';
  category: string;
  popular: boolean;
  inStock: boolean;
  variants: ProductVariant[];
}

export default function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*, product_variants(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedProducts: Product[] = (data || []).map(p => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.product_variants?.[0]?.price || 0,
        image: p.image_url,
        status: p.status as 'online' | 'offline' | 'maintenance',
        category: p.category,
        popular: p.popular || false,
        inStock: p.status === 'online',
        variants: (p.product_variants || []).map((v: any) => ({
          id: v.id,
          name: v.name,
          price: v.price,
          features: v.features || [],
          license_keys: v.license_keys || [],
          shopify_variant_id: v.shopify_variant_id || '',
          guide_loader_link: v.guide_loader_link || ''
        }))
      }));

      setProducts(formattedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (product: Omit<Product, 'id'>) => {
    try {
      // Insert product
      const { data: newProduct, error: productError } = await supabase
        .from('products')
        .insert({
          name: product.name,
          description: product.description,
          image_url: product.image,
          category: product.category,
          status: product.status
        })
        .select()
        .single();

      if (productError) {
        console.error('Product insert error:', productError);
        throw productError;
      }

      // Insert variants
      if (product.variants && product.variants.length > 0) {
        const variantsToInsert = product.variants.map(v => ({
          product_id: newProduct.id,
          name: v.name,
          price: v.price,
          license_keys: v.license_keys || [],
          shopify_variant_id: v.shopify_variant_id || null,
          guide_loader_link: v.guide_loader_link || null
        }));

        const { error: variantsError } = await supabase
          .from('product_variants')
          .insert(variantsToInsert);

        if (variantsError) {
          console.error('Variants insert error:', variantsError);
          throw variantsError;
        }
      }

      await loadProducts();
      setIsFormOpen(false);
      alert('Product added successfully!');
    } catch (error: any) {
      console.error('Error adding product:', error);
      alert(`Failed to add product: ${error.message || 'Please try again.'}`);
    }
  };

  const handleEditProduct = async (product: Product) => {
    try {
      // Update product
      const { error: productError } = await supabase
        .from('products')
        .update({
          name: product.name,
          description: product.description,
          image_url: product.image,
          category: product.category,
          status: product.status
        })
        .eq('id', product.id);

      if (productError) throw productError;

      // Delete old variants
      const { error: deleteError } = await supabase
        .from('product_variants')
        .delete()
        .eq('product_id', product.id);

      if (deleteError) throw deleteError;

      // Insert new variants
      if (product.variants && product.variants.length > 0) {
        const variantsToInsert = product.variants.map(v => ({
          product_id: product.id,
          name: v.name,
          price: v.price,
          license_keys: v.license_keys || [],
          shopify_variant_id: v.shopify_variant_id || null,
          guide_loader_link: v.guide_loader_link || null
        }));

        const { error: variantsError } = await supabase
          .from('product_variants')
          .insert(variantsToInsert);

        if (variantsError) throw variantsError;
      }

      await loadProducts();
      setEditingProduct(null);
      setIsFormOpen(false);
      alert('Product updated successfully!');
    } catch (error: any) {
      console.error('Error updating product:', error);
      alert(`Failed to update product: ${error.message || 'Please try again.'}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        // Variants will be deleted automatically due to CASCADE
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await loadProducts();
        alert('Product deleted successfully!');
      } catch (error: any) {
        console.error('Error deleting product:', error);
        alert(`Failed to delete product: ${error.message || 'Please try again.'}`);
      }
    }
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      {!isFormOpen ? (
        <ProductList
          products={products}
          onAdd={() => setIsFormOpen(true)}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteProduct}
        />
      ) : (
        <ProductForm
          product={editingProduct}
          onSave={editingProduct ? handleEditProduct : handleAddProduct}
          onCancel={handleCloseForm}
        />
      )}
    </div>
  );
}
