import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/Profile';
import PrivateRoute from './components/auth/PrivateRoute';
import RoleRoute from './components/auth/RoleRoute';
import ServiceBrowse from './pages/customer/ServiceBrowse';
import ServiceDetails from './pages/customer/ServiceDetails';
import BookingConfirmation from './pages/customer/BookingConfirmation';
import CustomerDashboard from './pages/dashboard/CustomerDashboard';
import ServiceList from './pages/provider/ServiceList';
import CreateService from './pages/provider/CreateService';
import ProviderDashboard from './pages/dashboard/ProviderDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import useAuthStore from './store/authStore';

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          {/* Landing / Root Logic */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                user?.role === 'admin' ? <Navigate to="/admin" replace /> :
                user?.role === 'provider' ? <Navigate to="/provider/dashboard" replace /> :
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Auth Routes */}
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
          <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />} />

          {/* Shared Private Routes */}
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

          {/* Customer Journey */}
          <Route path="/services" element={<PrivateRoute><RoleRoute allowedRoles={['customer', 'admin']}><ServiceBrowse /></RoleRoute></PrivateRoute>} />
          <Route path="/services/:id" element={<PrivateRoute><RoleRoute allowedRoles={['customer', 'admin']}><ServiceDetails /></RoleRoute></PrivateRoute>} />
          <Route path="/bookings/confirm" element={<PrivateRoute><RoleRoute allowedRoles={['customer', 'admin']}><BookingConfirmation /></RoleRoute></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><RoleRoute allowedRoles={['customer', 'admin']}><CustomerDashboard /></RoleRoute></PrivateRoute>} />

          {/* Provider Journey */}
          <Route path="/provider/dashboard" element={<PrivateRoute><RoleRoute allowedRoles={['provider', 'admin']}><ProviderDashboard /></RoleRoute></PrivateRoute>} />
          <Route path="/provider/services" element={<PrivateRoute><RoleRoute allowedRoles={['provider', 'admin']}><ServiceList /></RoleRoute></PrivateRoute>} />
          <Route path="/provider/services/new" element={<PrivateRoute><RoleRoute allowedRoles={['provider', 'admin']}><CreateService /></RoleRoute></PrivateRoute>} />

          {/* Admin Journey */}
          <Route path="/admin" element={<PrivateRoute><RoleRoute allowedRoles={['admin']}><AdminDashboard /></RoleRoute></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
