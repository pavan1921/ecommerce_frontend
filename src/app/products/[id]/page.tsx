'use client';

import { useEffect, useState } from 'react';
import { useCart } from '../../CartContext';
import Image from 'next/image';
import Link from 'next/link';

interface Product {
  _id: string;
  name: string;
  image: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  countInStock: number;
}

export default function ProductDetailsPage({ params }: { params: { id: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/products/${params.id}`);
        if (!res.ok) {
          throw new Error('Failed to fetch product');
        }
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        setError('Failed to fetch product.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [params.id]);

  if (loading) {
    return <div className="text-center p-8">Loading...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  if (!product) {
    return <div className="text-center p-8">Product not found.</div>;
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">&larr; Go Back</Link>
      <div className="flex flex-col md:flex-row gap-8 bg-white p-6 rounded-lg shadow-lg">
        <div className="flex-shrink-0">
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={400}
            className="rounded-lg object-cover shadow-md"
          />
        </div>
        <div className="flex-grow">
          <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
          <p className="text-xl text-gray-600 mb-4">${product.price}</p>
          <p className="text-gray-700 mb-6">{product.description}</p>
          <div className="mb-6">
            <p className="text-gray-800"><strong>Brand:</strong> {product.brand}</p>
            <p className="text-gray-800"><strong>Category:</strong> {product.category}</p>
            <p className="text-gray-800"><strong>Status:</strong> {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}</p>
          </div>
          <button
            onClick={() => addToCart(product)}
            className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}