import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import AvailablePets from './pages/AvailablePets';
import PostPet from './pages/PostPet';
import PetDetail from './pages/PetDetail';
import MyPets from './pages/MyPets';
import EditPet from './pages/EditPet';
import MyRequests from './pages/MyRequests';
import AdoptionRequests from './pages/AdoptionRequests';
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
        <Route path="/my-pets" element={<ProtectedRoute><MyPets /></ProtectedRoute>} />
        <Route path="/my-pets/:id/edit" element={<ProtectedRoute><EditPet /></ProtectedRoute>} />
        <Route path="/adoption-requests" element={<ProtectedRoute><AdoptionRequests /></ProtectedRoute>} />
        <Route path="/requests" element={<ProtectedRoute><MyRequests /></ProtectedRoute>} />
      </Routes>
    </>
  );
}