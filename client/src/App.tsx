import { Fragment, useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/header';
import Footer from './components/footer';
import Home from './pages/Home';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import Notification from './components/Notification';
import Login from './pages/Login'; // Import actual Login component
import Register from './pages/Register'; // Import actual Register component
import cart from '@/utils/cart'; // Import the cart object
import { RequireAuth } from '@/components/require-auth';
import type { NotificationState } from '@/commons/types.ts';


function App() {
  const [notification, setNotification] = useState<NotificationState>({
    show: false,
    message: '',
    x: 0,
    y: 0,
  });

  const [cartItemCount, setCartItemCount] = useState(cart.getTotalItems());

  useEffect(() => {
    const unsubscribe = cart.subscribe(() => {
      setCartItemCount(cart.getTotalItems());
    });
    return () => unsubscribe();
  }, []);

  return (
      <Fragment>
        <Header cartItemCount={cartItemCount} />
        <Notification notification={notification} />
        <main>
          <Routes>
            {/* rotas públicas */}
            <Route path="/" element={<Home setNotification={setNotification} />} />
            <Route path="/carrinho" element={<CartPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Register />} />
            <Route path="/produtos/:id" element={
              <ProductPage setNotification=
              {setNotification} />} />

            {/* protegidas */}
              <Route element={<RequireAuth />}>
              <Route path="/teste-auth" element={<h1>Área protegida</h1>} />
            </Route>
          </Routes>
        </main>
        <Footer />
      </Fragment>
  );
}

export default App;
