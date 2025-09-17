'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface OrderItem {
  name: string;
  quantity: number;
  image: string;
  price: number;
  product: { // Updated interface to handle populated product data
    name: string;
    image: string;
  };
}

interface Order {
  _id: string;
  orderItems: OrderItem[];
  totalPrice: number;
  createdAt: string;
  isPaid: boolean;
  isDelivered: boolean;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      const fetchOrders = async () => {
        try {
          const res = await fetch('http://localhost:5000/api/orders/myorders', {
            headers: {
              'Authorization': `Bearer ${user.token}`,
            },
          });

          if (!res.ok) {
            throw new Error('Failed to fetch orders');
          }

          const data = await res.json();
          setOrders(data);
        } catch (err) {
          setError('Failed to fetch orders.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    }
  }, [user, router]);

  if (loading) {
    return <div className="text-center p-8">Loading your orders...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">My Profile</h1>
      <div className="bg-white rounded-lg shadow-xl p-6 md:p-10">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">My Orders</h2>
        {orders.length === 0 ? (
          <p className="text-center text-gray-600">You have not placed any orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-600">
                  <th className="px-4 py-2 border text-gray-800">ID</th>
                  <th className="px-4 py-2 border text-gray-800">PRODUCTS</th>
                  <th className="px-4 py-2 border text-gray-800">DATE</th>
                  <th className="px-4 py-2 border text-gray-800">TOTAL</th>
                  <th className="px-4 py-2 border text-gray-800">PAID</th>
                  <th className="px-4 py-2 border text-gray-800">DELIVERED</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 border text-gray-600">{order._id}</td>
                    <td className="px-4 py-2 border text-gray-600">
                      <div className="flex flex-col space-y-2">
                        {order.orderItems.map((item, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            {item.product && item.product.image ? (
                              <Image
                                src={item.product.image}
                                alt={item.product.name}
                                width={32}
                                height={32}
                                className="rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-8 h-8 flex items-center justify-center bg-gray-200 text-xs text-gray-500 rounded-full">
                                No Img
                              </div>
                            )}
                            <span>{item.product.name} ({item.quantity})</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2 border text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-2 border text-gray-600">${order.totalPrice.toFixed(2)}</td>
                    <td className="px-4 py-2 border text-center">
                      {order.isPaid ? (
                        <span className="text-green-600 font-bold">Yes</span>
                      ) : (
                        <span className="text-red-600 font-bold">No</span>
                      )}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      {order.isDelivered ? (
                        <span className="text-green-600 font-bold">Yes</span>
                      ) : (
                        <span className="text-red-600 font-bold">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}