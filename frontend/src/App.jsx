import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import "./App.css";

// PAGES
import Homepage from "./pages/Homepage";
import NewInPage from "./pages/NewInPage";
import FestivePage from "./pages/FestivePage";
import OurStoryPage from "./pages/OurStoryPage";
import UnderPage from "./pages/UnderPage";
import ProductPage from "./pages/ProductPage";
import CartDrawer from "./components/CartDrawer";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import AuthCallback from "./pages/AuthCallback";

// Auth utils
import ProtectedRoute from "./components/ProtectedRoute";

// Optional: smooth scroll to top on navigation
import { useLocation } from "react-router-dom";
import MyAccountPage from "./pages/MyAccountPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import WishlistPage from "./pages/WishlistPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

function App() {
  useEffect(() => {
    AOS.init({ once: true });
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <CartDrawer />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Homepage />} />
        <Route path="/collections/new" element={<NewInPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/collections/festive" element={<FestivePage />} />
        <Route path="/collections/under" element={<UnderPage />} />
        <Route path="/about" element={<OurStoryPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected routes */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <MyAccountPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
          
              <WishlistPage />
          
          }
        />

        {/* 404 fallback */}
        <Route path="*" element={<Homepage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
