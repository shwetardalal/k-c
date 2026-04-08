import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import UploadCrop from './pages/farmer/UploadCrop';
import FarmerProfile from './pages/farmer/FarmerProfile';
import ReverseAuction from './pages/farmer/ReverseAuction';
import BuyerMarketplace from './pages/buyer/BuyerMarketplace';
import ProductDetails from './pages/buyer/ProductDetails';
import Cart from './pages/buyer/Cart';
import Chat from './pages/Chat';
import AIChatbot from './components/AIChatbot';

// Route after login based on active role
const RootRedirect = () => {
  const { userProfile, activeRole, loading } = useAuth();
  if (loading) return null;
  if (!userProfile) return <Navigate to="/onboarding" replace />;
  if (activeRole === 'farmer') return <Navigate to="/farmer" replace />;
  if (activeRole === 'buyer') return <Navigate to="/buyer" replace />;
  return <Navigate to="/landing" replace />;
};

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
              <Toaster position="top-center" toastOptions={{ className: 'font-bold rounded-xl shadow-lg border border-gray-100' }} />
              <Navbar />
              <AIChatbot />

              <main className="flex-grow w-full">
                <Routes>
                  {/* Public Routes — no auth needed */}
                  <Route path="/landing" element={<LandingPage />} />
                  <Route path="/login" element={<Login />} />

                  {/* Authenticated Setup Route */}
                  <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
                  <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

                  {/* Farmer Routes — accessible by anyone with farmer role */}
                  <Route path="/farmer/*" element={
                    <ProtectedRoute>
                      <Routes>
                        <Route path="/" element={<FarmerDashboard />} />
                        <Route path="/upload" element={<UploadCrop />} />
                        <Route path="/profile" element={<FarmerProfile />} />
                        <Route path="/auction" element={<ReverseAuction />} />
                      </Routes>
                    </ProtectedRoute>
                  } />

                  {/* Buyer Routes — accessible by anyone with buyer role */}
                  <Route path="/buyer/*" element={
                    <ProtectedRoute>
                      <Routes>
                        <Route path="/" element={<BuyerMarketplace />} />
                        <Route path="/product/:id" element={<ProductDetails />} />
                        <Route path="/cart" element={<Cart />} />
                      </Routes>
                    </ProtectedRoute>
                  } />

                  {/* Root: show landing to logged-out visitors, redirect to dashboard if logged in */}
                  <Route path="/" element={<LandingOrRedirect />} />
                </Routes>
              </main>

              <Footer />
            </div>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

// Shows landing page for guests, redirects logged-in users to their dashboard
const LandingOrRedirect = () => {
  const { user, activeRole, loading } = useAuth();
  if (loading) return null;
  if (!user) return <LandingPage />;
  if (activeRole === 'farmer') return <Navigate to="/farmer" replace />;
  if (activeRole === 'buyer') return <Navigate to="/buyer" replace />;
  return <Navigate to="/onboarding" replace />;
};

export default App;
