import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './HomePage';
import SearchPage from '../pages/SearchPage';
import ProductDetailPage from '../pages/ProductDetailPage';
import NotFoundPage from '../pages/NotFoundPage';
import BobaMascot from './BobaMascot';

function App() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="nav-root">
        <div className="nav-inner">
          <Link to="/" className="nav-logo">Boardwalk</Link>
          <div className="flex items-center gap-6">
            <Link to="/" className="nav-link">Discover</Link>
            <Link to="/saved" className="nav-link">Saved</Link>
            <Link to="/planner" className="nav-link">Planner</Link>
          </div>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <BobaMascot />
    </div>
  );
}

export default App;
