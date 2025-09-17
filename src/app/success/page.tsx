'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useCart } from '../CartContext';

export default function SuccessPage() {
  const { cart, removeFromCart } = useCart();

  useEffect(() => {
    // This is where you'd clear the cart after a successful checkout.
    // We'll clear the items one by one for now.
    cart.forEach(item => {
      removeFromCart(item._id);
    });
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-8 text-center">
      <div className="bg-white rounded-xl shadow-2xl p-10 md:p-16">
        <svg
          className="w-24 h-24 text-green-500 mx-auto mb-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Order Confirmed!</h1>
        <p className="text-lg text-gray-600 mb-6">Thank you for your purchase. Your order is on its way!</p>
        <Link
          href="/"
          className="inline-block bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-md hover:bg-blue-700 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}