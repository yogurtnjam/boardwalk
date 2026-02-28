import React from 'react';
import { Heart } from 'lucide-react';

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image-stack">
        <img src={product?.image || 'https://via.placeholder.com/300x400'} alt={product?.name || 'Product'} />
        <button className="favorite-btn">
          <Heart size={20} />
        </button>
      </div>
      <div className="product-info">
        <p className="brand">{product?.brand || 'Brand Name'}</p>
        <h3>{product?.name || 'Product Name'}</h3>
        <p className="price">${product?.price || '99'}</p>
      </div>
    </div>
  );
}

export default ProductCard;
