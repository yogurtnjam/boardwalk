import { Routes, Route } from 'react-router-dom';
import NavBar from './NavBar';
import LandingPage from '../pages/LandingPage';
import PlannerPage from '../pages/PlannerPage';
import StylistPage from '../pages/StylistPage';

function App() {
  return (
    <div className="min-h-screen">
      <NavBar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/stylist" element={<StylistPage />} />
      </Routes>
    </div>
  );
}

export default App;
