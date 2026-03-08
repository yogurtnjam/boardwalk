import React from 'react';
import { Heart, Calendar } from 'lucide-react';

function ProductCard({ product }) {
  return (
    <div className="group relative cursor-pointer">
      <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden mb-3 group-hover:shadow-lg transition-shadow">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300x400'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
        />
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
            aria-label="Save product"
            onClick={e => e.preventDefault()}
          >
            <Heart size={16} />
          </button>
          <button
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
            aria-label="Add to planner"
            onClick={e => e.preventDefault()}
          >
            <Calendar size={16} />
          </button>
        </div>
        {product.sustainable && (
          <span className="absolute bottom-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            Sustainable
          </span>
        )}
      </div>
      <p className="text-sm text-gray-600">{product.brand?.name || 'Brand'}</p>
      <h3 className="font-medium mb-1">{product.name}</h3>
      <p className="text-lg font-semibold">${product.price}</p>
    </div>
  );
}

export default ProductCard;
