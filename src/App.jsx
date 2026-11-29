import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import StatusBanner from './components/StatusBanner'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { HowItWorksPage, AboutPage, ContactPage } from './pages/StaticPages'
import ExploreProducePage from './pages/ExploreProducePage'
import ProduceDetailsPage from './pages/ProduceDetailsPage'
import FarmerDashboardPage from './pages/FarmerDashboardPage'
import PublishProducePage from './pages/PublishProducePage'
import MyProducePage from './pages/MyProducePage'
import BuyerDashboardPage from './pages/BuyerDashboardPage'
import InboxPage from './pages/InboxPage'
import MarketIntelligencePage from './pages/MarketIntelligencePage'
import NetReturnCalculatorPage from './pages/NetReturnCalculatorPage'
import LogisticsPage from './pages/LogisticsPage'
import ProfilePage from './pages/ProfilePage'
import AdminDashboardPage from './pages/AdminDashboardPage'

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
          <div className="min-h-screen flex flex-col bg-[#FAF9F2] text-[#263238] overflow-x-clip">
            <StatusBanner />
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/explore" element={<ExploreProducePage />} />
                <Route path="/produce/:id" element={<ProduceDetailsPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/market" element={<MarketIntelligencePage />} />
                <Route path="/calculator" element={<NetReturnCalculatorPage />} />
                <Route path="/logistics" element={<LogisticsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Farmer Routes */}
                <Route
                  path="/farmer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['farmer']}>
                      <FarmerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/farmer/publish"
                  element={
                    <ProtectedRoute allowedRoles={['farmer']}>
                      <PublishProducePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/farmer/edit/:id"
                  element={
                    <ProtectedRoute allowedRoles={['farmer']}>
                      <PublishProducePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/farmer/my-produce"
                  element={
                    <ProtectedRoute allowedRoles={['farmer']}>
                      <MyProducePage />
                    </ProtectedRoute>
                  }
                />

                {/* Buyer Routes */}
                <Route
                  path="/buyer/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['buyer']}>
                      <BuyerDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Authenticated Routes */}
                <Route
                  path="/inbox"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'buyer']}>
                      <InboxPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'farmer',
                        'buyer',
                        'transport_provider',
                        'storage_provider',
                        'admin',
                      ]}
                    >
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </HashRouter>
    </AuthProvider>
  )
}
