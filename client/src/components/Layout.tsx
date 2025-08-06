import React from 'react';
import { Outlet } from 'react-router-dom';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-orange-600">🍌 Banana</h1>
            </div>
            <nav className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="/" className="text-gray-900 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  Home
                </a>
                <a href="/menu" className="text-gray-900 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  Menu
                </a>
                <a href="/orders" className="text-gray-900 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  Orders
                </a>
                <a href="/subscriptions" className="text-gray-900 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                  Subscriptions
                </a>
              </div>
            </nav>
            <div className="flex items-center space-x-4">
              <a href="/login" className="text-gray-900 hover:text-orange-600 px-3 py-2 rounded-md text-sm font-medium">
                Login
              </a>
              <a href="/register" className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">🍌 Banana Tiffin</h3>
              <p className="text-gray-400">Fresh, delicious tiffin delivery service for your daily needs.</p>
            </div>
            <div>
              <h4 className="text-md font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/menu" className="hover:text-white">Menu</a></li>
                <li><a href="/subscriptions" className="hover:text-white">Subscriptions</a></li>
                <li><a href="/orders" className="hover:text-white">Track Order</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/help" className="hover:text-white">Help Center</a></li>
                <li><a href="/contact" className="hover:text-white">Contact Us</a></li>
                <li><a href="/faq" className="hover:text-white">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-semibold mb-4">Contact Info</h4>
              <div className="text-gray-400 space-y-2">
                <p>📞 +91 9876543210</p>
                <p>📧 support@banana-tiffin.com</p>
                <p>📍 Delhi, India</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400">
            <p>&copy; 2024 Banana Tiffin Platform. Built with ❤️ by the Banana Team.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout; 