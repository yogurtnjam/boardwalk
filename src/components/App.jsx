import { Routes, Route, Link } from 'react-router-dom';
import SearchPage from '../pages/SearchPage';
import ProductDetailPage from '../pages/ProductDetailPage';

function App() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="nav-root">
        <div className="nav-inner">
          <span className="nav-logo">Boardwalk</span>
          <div className="flex items-center gap-6">
            <Link to="/" className="nav-link">Discover</Link>
            <Link to="/saved" className="nav-link">Saved</Link>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<SearchPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
      </Routes>
    </div>
  );
}

export default App;