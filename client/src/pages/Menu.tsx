import React from 'react';

const Menu: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Our Menu</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="h-48 bg-gray-200 flex items-center justify-center">
              <span className="text-gray-500 text-lg">Menu Item {item}</span>
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-2">Delicious Tiffin {item}</h3>
              <p className="text-gray-600 text-sm mb-3">Fresh homestyle meal with rice, dal, vegetables, and more.</p>
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-orange-600">₹120</span>
                <button className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md text-sm">
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu; 