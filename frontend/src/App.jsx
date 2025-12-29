import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import POS from './pages/POS';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/pos" element={<POS />} />
          {/* Add Dashboard route here */}
          <Route path="/" element={<Navigate to="/pos" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
