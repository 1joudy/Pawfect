import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import AvailablePets from './pages/AvailablePets';
import PostPet from './pages/PostPet';
import PetDetail from './pages/PetDetail';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/pets" element={<AvailablePets />} />
        <Route path="/pets/new" element={<ProtectedRoute><PostPet /></ProtectedRoute>} />
        <Route path="/pets/:id" element={<PetDetail />} />
        {/* Teammates: add your routes below this line */}
      </Routes>
    </>
  );
}