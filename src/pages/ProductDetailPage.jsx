import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:9090/api/products/${id}`)
      .then(r => r.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="container-boardwalk py-20">Loading...</div>;
  if (error) return <div className="container-boardwalk py-20">Error: {error}</div>;
  if (!product) return <div className="container-boardwalk py-20">Product not found</div>;

  return (
    <div className="container-boardwalk py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <img 
          src={product.images?.[0] || 'https://via.placeholder.com/600x800'} 
          alt={product.name}
          className="w-full rounded-lg"
        />
        <div>
          <p className="text-sm text-gray-600 mb-2">{product.brand?.name}</p>
          <h1 className="text-4xl font-semibold mb-4">{product.name}</h1>
          <p className="text-3xl font-bold mb-6">${product.price}</p>
          <p className="text-gray-700 mb-8">{product.description}</p>
          <button className="btn-primary w-full">Add to Favorites</button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
