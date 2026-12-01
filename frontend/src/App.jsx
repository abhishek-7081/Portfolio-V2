import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'motion/react';
import Home from './pages/Home';
import PrivateRoute from './components/PrivateRoute';
import Loader from './components/Loader';
import './styles/global.css';

const Timeline = lazy(() => import('./pages/Timeline'));
const Admin = lazy(() => import('./pages/Admin'));
const Login = lazy(() => import('./pages/Login'));

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return null;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route
          path="/timeline"
          element={
            <Suspense fallback={<Loader variant="timeline" />}>
              <Timeline />
            </Suspense>
          }
        />
        <Route
          path="/login"
          element={
            <Suspense fallback={<Loader variant="login" />}>
              <Login />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Suspense fallback={<Loader variant="auth" />}>
                <Admin />
              </Suspense>
            </PrivateRoute>
          }
        />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ScrollToTop />
        <AnimatedRoutes />
      </Router>
    </MotionConfig>
  );
}

export default App;
