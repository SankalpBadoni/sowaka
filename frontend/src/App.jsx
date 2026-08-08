import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';

// Simple Auth Context
const AuthContext = React.createContext();

export const useAuth = () => React.useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user')));

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !user.roles.some(role => allowedRoles.includes(role))) {
    return <Navigate to="/" replace />; // Redirect to default page if unauthorized
  }

  return children;
};

// Navbar Component
const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center text-xl font-bold text-blue-600">
              Evalia
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {user.roles.includes('Employee') && (
                <Link to="/my-feedback" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  My Feedback
                </Link>
              )}
              {(user.roles.includes('Manager') || user.roles.includes('HR')) && (
                <Link to="/team-reviews" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  Team Reviews
                </Link>
              )}
              {user.roles.includes('HR') && (
                <Link to="/hr-dashboard" className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  HR Dashboard
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-4">Welcome, {user.name}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Placeholder Pages - We will overwrite these
import Login from './pages/Login';
import MyFeedback from './pages/MyFeedback';
import TeamReviews from './pages/TeamReviews';
import HRDashboard from './pages/HRDashboard';

const MainLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      {children}
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/my-feedback" element={
            <ProtectedRoute allowedRoles={['Employee', 'Manager', 'HR']}>
              <MainLayout><MyFeedback /></MainLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/team-reviews" element={
            <ProtectedRoute allowedRoles={['Manager', 'HR']}>
              <MainLayout><TeamReviews /></MainLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/hr-dashboard" element={
            <ProtectedRoute allowedRoles={['HR']}>
              <MainLayout><HRDashboard /></MainLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/" element={
            <ProtectedRoute>
              {/* Default redirect logic based on highest privilege role */}
              <MainLayout>
                <Navigate to="/my-feedback" replace />
              </MainLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
