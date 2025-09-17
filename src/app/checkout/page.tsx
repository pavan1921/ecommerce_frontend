'use client';

import { useState } from 'react';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function CheckoutPage() {
  const { cart, cartCount, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [shippingInfo, setShippingInfo] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [errors, setErrors] = useState({
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingInfo({ ...shippingInfo, [e.target.id]: e.target.value });
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      address: '',
      city: '',
      postalCode: '',
      country: '',
    };

    if (!shippingInfo.address.trim()) {
      newErrors.address = 'Address is required.';
      isValid = false;
    }
    if (!shippingInfo.city.trim()) {
      newErrors.city = 'City is required.';
      isValid = false;
    }
    if (!shippingInfo.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required.';
      isValid = false;
    }
    if (!shippingInfo.country.trim()) {
      newErrors.country = 'Country is required.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
        alert('You must be logged in to checkout.');
        router.push('/login?redirect=/checkout');
        return;
    }

    if (validateForm()) {
      try {
        const orderItems = cart.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          image: item.image,
          price: item.price,
          product: item._id,
        }));
        
        const res = await fetch('http://localhost:5000/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            orderItems,
            shippingAddress: shippingInfo,
            paymentMethod: 'PayPal',
            totalPrice: total,
          }),
        });

        if (res.ok) {
          console.log('Order placed successfully!');
          clearCart();
          router.push('/success');
        } else {
          const errorData = await res.json();
          console.error('Checkout failed:', errorData);
          alert(`Checkout failed: ${errorData.message}`);
        }
      } catch (error) {
        console.error('An error occurred during checkout:', error);
        alert('An error occurred. Please try again.');
      }
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="bg-white rounded-lg shadow-xl p-6 md:p-10">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">Checkout</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Shipping Information Form */}
          <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Shipping Information</h2>
            <form className="space-y-4" onSubmit={handleCheckout}>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="address">Address</label>
                <input
                  type="text"
                  id="address"
                  value={shippingInfo.address}
                  onChange={handleShippingChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
                  placeholder="Enter your address"
                />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  value={shippingInfo.city}
                  onChange={handleShippingChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
                  placeholder="Enter your city"
                />
                {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="postalCode">Postal Code</label>
                <input
                  type="text"
                  id="postalCode"
                  value={shippingInfo.postalCode}
                  onChange={handleShippingChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
                  placeholder="Enter your postal code"
                />
                {errors.postalCode && <p className="text-red-500 text-sm mt-1">{errors.postalCode}</p>}
              </div>
              <div>
                <label className="block text-gray-700 font-bold mb-2" htmlFor="country">Country</label>
                <input
                  type="text"
                  id="country"
                  value={shippingInfo.country}
                  onChange={handleShippingChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
                  placeholder="Enter your country"
                />
                {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country}</p>}
              </div>
              <button
                type="submit"
                className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:bg-green-700 transition-colors"
              >
                Proceed to Payment
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="p-6 rounded-lg shadow-inner bg-gray-50">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Order Summary ({cartCount} items)</h2>
            <div className="space-y-4 overflow-y-auto max-h-96">
              {cart.map((item) => (
                <div key={item._id} className="flex items-center space-x-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={64}
                    height={64}
                    className="rounded-lg object-cover"
                  />
                  <div className="flex-grow">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <p className="text-gray-600">${item.price.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <span className="font-bold text-gray-800">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-300">
              <h3 className="text-xl font-bold text-right text-gray-800">Total: ${total.toFixed(2)}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}