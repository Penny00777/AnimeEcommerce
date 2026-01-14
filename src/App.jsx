import { useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/SiteFooter.jsx'
import HomePage from './pages/HomePage.jsx'
import CategoryPage from './pages/CategoryPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrderSuccessPage from './pages/OrderSuccessPage.jsx'
import MyOrdersPage from './pages/MyOrdersPage.jsx'
import OrderDetailsPage from './pages/OrderDetailsPage.jsx'
import EsewaCallbackPage from './pages/EsewaCallbackPage.jsx'
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import RefundPolicyPage from './pages/RefundPolicyPage.jsx'
import ShippingPolicyPage from './pages/ShippingPolicyPage.jsx'
import SupportPage from './pages/SupportPage.jsx'
import AuthSheet from './components/auth/AuthSheet.jsx'
import CartDrawer from './components/cart/CartDrawer.jsx'
import WishlistDrawer from './components/wishlist/WishlistDrawer.jsx'
import ProfileSheet from './components/auth/ProfileSheet.jsx'
import ProfileHubPage from './pages/ProfileHubPage.jsx'
import {
  AccountInfoTab,
  AddressBookTab,
  SecurityTab,
  ProfileOrdersTab,
  NotificationsTab,
  SupportTab,
  FeedbackTab,
} from './pages/ProfileTabs.jsx'
import AdminRoute from './admin/routes/AdminRoute.jsx'
import AdminLayout from './admin/layout/AdminLayout.jsx'
import AdminDashboardPage from './admin/pages/AdminDashboardPage.jsx'
import AdminProductsPage from './admin/pages/AdminProductsPage.jsx'
import AdminOrdersPage from './admin/pages/AdminOrdersPage.jsx'
import AdminUsersPage from './admin/pages/AdminUsersPage.jsx'
import AdminAnalyticsPage from './admin/pages/AdminAnalyticsPage.jsx'
import AdminAddressesPage from './admin/pages/AdminAddressesPage.jsx'
import AdminSettingsPage from './admin/pages/AdminSettingsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function AppShell() {
  const [authMode, setAuthMode] = useState(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isWishlistOpen, setIsWishlistOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const location = useLocation()

  const isAdminRoute = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen bg-[var(--app-bg)] text-[color:var(--app-text)] transition-colors duration-300">
      {!isAdminRoute && (
        <Navbar
          onOpenAuth={setAuthMode}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenWishlist={() => setIsWishlistOpen(true)}
          onOpenProfile={() => setIsProfileOpen(true)}
        />
      )}
      <main className={isAdminRoute ? '' : 'pt-24'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:categoryId" element={<CategoryPage />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success/:orderId" element={<OrderSuccessPage />} />
          <Route path="/esewa/success" element={<EsewaCallbackPage mode="success" />} />
          <Route path="/esewa/failure" element={<EsewaCallbackPage mode="failure" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/account/orders" element={<MyOrdersPage />} />
          <Route path="/account/orders/:orderId" element={<OrderDetailsPage />} />
          <Route path="/account/profile" element={<ProfileHubPage />}>
            <Route index element={<AccountInfoTab />} />
            <Route path="addresses" element={<AddressBookTab />} />
            <Route path="security" element={<SecurityTab />} />
            <Route path="orders" element={<ProfileOrdersTab />} />
            <Route path="notifications" element={<NotificationsTab />} />
            <Route path="support" element={<SupportTab />} />
            <Route path="feedback" element={<FeedbackTab />} />
          </Route>
          <Route path="/legal/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/legal/terms" element={<TermsPage />} />
          <Route path="/legal/refunds" element={<RefundPolicyPage />} />
          <Route path="/legal/shipping" element={<ShippingPolicyPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route
            path="/admin/*"
            element={(
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            )}
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="addresses" element={<AdminAddressesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isAdminRoute && (
        <>
          <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
          <WishlistDrawer isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />
          <AuthSheet
            mode={authMode}
            onClose={() => setAuthMode(null)}
            onSwitch={setAuthMode}
          />
          <ProfileSheet open={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
          <Footer />
        </>
      )}
      <Toaster position="top-right" />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
