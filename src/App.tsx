import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import Dashboard from './pages/Dashboard';
import Beds from './pages/Beds';
import Plant from './pages/Plant';
import BedDetail from './pages/BedDetail';
import FarmMap from './pages/FarmMap';

function App() {
  return (
    <BrowserRouter>
      <div style={{ maxWidth: 600, margin: '0 auto', minHeight: '100vh', position: 'relative' }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/beds" element={<Beds />} />
          <Route path="/plant" element={<Plant />} />
          <Route path="/map" element={<FarmMap />} />
          <Route path="/bed/:id" element={<BedDetail />} />
        </Routes>
        <NavBar />
      </div>
    </BrowserRouter>
  );
}

export default App;
