import React, { useState } from 'react';
import { Search } from 'lucide-react';

function SearchBar({ onSearch, initialValue = '' }) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="relative max-w-2xl">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
      <input
        type="text"
        placeholder="Describe your vibe..."
        value={value}
        onChange={e => setValue(e.target.value)}
        className="w-full pl-12 pr-28 py-3 border border-gray-200 rounded-full focus:outline-none focus:border-gray-900"
        aria-label="Search products"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-4 py-1.5 rounded-full text-sm hover:bg-gray-700 transition-colors"
      >
        Search
      </button>
    </form>
  );
}

export default SearchBar;
