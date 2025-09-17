'use client';

import './globals.css';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { CartProvider, useCart } from './CartContext';
import { AuthProvider, useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const inter = Inter({ subsets: ['latin'] });

// Define a separate component for the header that can use the hooks
function Header() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const { cartCount } = useCart();
  const { user, logout } = useAuth();

  const submitHandler = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      router.push(`/?keyword=${keyword}`);
    } else {
      router.push('/');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        <Link href="/" className="text-2xl font-bold">
          MyShop
        </Link>
        <form onSubmit={submitHandler} className="flex-grow max-w-lg w-full md:mx-4">
          <input
            type="text"
            name="q"
            onChange={(e) => setKeyword(e.target.value)}
            value={keyword}
            placeholder="Search products..."
            className="w-full py-2 px-4 rounded-lg text-black bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
          />
        </form>
        <nav>
          <ul className="flex space-x-4 items-center">
            <li>
              <Link href="/" className="hover:text-gray-300">
                Home
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-gray-300 relative">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.182 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>
            {user ? (
              <>
                <li>
                  <Link href="/profile" className="hover:text-gray-300 font-semibold">
                    {user.name}
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="hover:text-gray-300">
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link href="/login" className="hover:text-gray-300">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-gray-300">
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <Header />
            <main className="min-h-screen">{children}</main>
            <footer className="bg-gray-800 text-white p-4 text-center">
              <p>© 2025 MyShop. All Rights Reserved by pavan sai.</p>
            </footer>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}