import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { AmbientBackdrop, PageTransition } from '../components/MotionPrimitives';
import '../styles/global.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: loginError } = await login(email, password);

    if (loginError) {
      setError(loginError.message);
    } else {
      navigate('/admin');
    }

    setLoading(false);
  };

  return (
    <PageTransition className="login-container">
      <AmbientBackdrop />
      <div className="login-theme-float">
        <ThemeSwitcher />
      </div>

      {loading && <Loader variant="login" />}
      <div className="glass-card login-card">
        <h2 className="section-title" style={{ marginBottom: '1rem', fontSize: '2rem' }}>
          Admin Login
        </h2>
        <p className="contact-subtitle" style={{ marginBottom: '1.75rem' }}>
          Secure access to portfolio dashboard.
        </p>

        {error && (
          <div style={{ color: '#ef4444', marginBottom: '1rem', textAlign: 'center', fontSize: '0.92rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="contact-form" style={{ width: '100%' }}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Admin ID (e.g. 1234)"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginTop: '1rem' }}>
            <input
              type="password"
              placeholder="Password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary submit-btn"
            style={{ width: '100%', marginTop: '1.5rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <Link to="/" className="btn btn-outline btn-sm">
            Return Home
          </Link>
        </div>
      </div>
      <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          position: relative;
        }
        .login-theme-float {
          position: fixed;
          top: 1.5rem;
          right: 1.5rem;
          z-index: 20;
        }
        .login-card {
          width: 100%;
          max-width: 440px;
          padding: 2.25rem !important;
        }
      `}</style>
    </PageTransition>
  );
};

export default Login;
