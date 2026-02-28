import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';

function SearchPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get('query') || '';

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`http://localhost:9090/api/search?query=${encodeURIComponent(query)}`)
      .then(r => {
        if (!r.ok) throw new Error(`Server error: ${r.status}`);
        return r.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [query]);

  const handleSearch = (q) => {
    navigate(`/?query=${encodeURIComponent(q)}`);
  };

  return (
    <div className="container-boardwalk py-12">
      <div className="mb-8">
        <SearchBar key={query} onSearch={handleSearch} initialValue={query} />
      </div>

      {query && !loading && !error && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold">
            Results for &ldquo;{query}&rdquo;
            <span className="text-gray-500 font-normal text-base ml-2">({products.length} items)</span>
          </h2>
        </div>
      )}

      {loading && (
        <div className="py-20 text-center text-gray-500">Searching...</div>
      )}

      {error && (
        <div className="py-20 text-center text-red-500">
          Could not load products. Please check the server and try again.
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <Link key={product._id} to={`/products/${product._id}`}>
              <ProductCard product={product} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
