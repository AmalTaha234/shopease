// App.jsx is the "map" of the website: which page appears for which URL.
import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import RequireRole from './components/RequireRole.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import ProductDetails from './pages/ProductDetails.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import NotFound from './pages/NotFound.jsx';
import SignIn from './pages/staff/SignIn.jsx';
import StaffStock from './pages/staff/StaffStock.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';

export default function App() {
  return (
    // AuthProvider shares the signed-in account; CartProvider shares one cart with every page
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Every page below is shown inside the shared Layout (header + footer) */}
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<Catalog />} />
            <Route path="products/:id" element={<ProductDetails />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order/:reference" element={<Confirmation />} />

            {/* Staff and admin areas: RequireRole shows them only to the right role */}
            <Route path="staff/sign-in" element={<SignIn />} />
            <Route element={<RequireRole role="staff" />}>
              <Route path="staff/stock" element={<StaffStock />} />
            </Route>
            <Route element={<RequireRole role="admin" />}>
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="admin/products" element={<AdminProducts />} />
            </Route>

            {/* Any other URL shows the "page not found" screen */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
