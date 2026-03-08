import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9090';

const PRICE_FILTERS = [
  { label: 'All', key: 'all', test: () => true },
  { label: 'Under $100', key: 'under100', test: (p) => p.price < 100 },
  { label: '$100–$200', key: '100to200', test: (p) => p.price >= 100 && p.price <= 200 },
  { label: '$200+', key: 'over200', test: (p) => p.price > 200 },
];

function SearchPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [priceFilter, setPriceFilter] = useState('all');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get('query') || '';

  useEffect(() => {
    setPriceFilter('all');
  }, [query]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_URL}/api/search?query=${encodeURIComponent(query)}`)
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
    navigate(`/search?query=${encodeURIComponent(q)}`);
  };

  const activeFilter = PRICE_FILTERS.find(f => f.key === priceFilter);
  const filteredProducts = products.filter(activeFilter.test);

  return (
    <div className="container-boardwalk py-12">
      <div className="mb-8">
        <SearchBar key={query} onSearch={handleSearch} initialValue={query} />
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {query && !loading && !error ? (
          <h2 className="text-xl font-semibold">
            Results for &ldquo;{query}&rdquo;
            <span className="text-gray-500 font-normal text-base ml-2">({filteredProducts.length} items)</span>
          </h2>
        ) : (
          <div />
        )}

        <div className="flex gap-2 flex-wrap">
          {PRICE_FILTERS.map(filter => (
            <button
              key={filter.key}
              onClick={() => setPriceFilter(filter.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                priceFilter === filter.key
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingSpinner message="Searching..." />}

      {error && (
        <div className="py-20 text-center">
          <p className="text-red-500 mb-2">Could not load products.</p>
          <p className="text-sm text-gray-500">Please check that the API server is running and try again.</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {filteredProducts.length === 0 && products.length === 0 && query && (
            <div className="py-20 text-center text-gray-500">
              No products found for &ldquo;{query}&rdquo;.
            </div>
          )}
          {filteredProducts.length === 0 && products.length > 0 && (
            <div className="py-20 text-center text-gray-500">
              No products match this price range.
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map(product => (
              <Link key={product._id} to={`/products/${product._id}`}>
                <ProductCard product={product} />
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default SearchPage;
