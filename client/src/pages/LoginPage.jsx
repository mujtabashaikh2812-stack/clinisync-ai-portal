import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, LogIn, HeartPulse, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const { login, authError, setAuthError } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!email) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address';
    if (!password) errors.password = 'Password is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setAuthError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      // Handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="auth-page"
      style={{
        background: 'radial-gradient(circle at 50% 20%, #0369a1 0%, #0f172a 60%, #070e1b 100%)',
        minHeight: 'calc(100vh - 65px)',
        position: 'relative',
        overflow: 'hidden',
        margin: '-1rem -1rem 0 -1rem',
      }}
    >
      {/* Ambient Radial Lights */}
      <div style={{ position: 'absolute', top: '-10%', left: '20%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(0,0,0,0) 70%)', pointerEvents: 'none' }} />

      <div
        className="auth-card"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          maxWidth: '440px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Brand Header Badge */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              backgroundColor: '#e0f2fe',
              color: 'var(--primary-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
              boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)',
            }}
          >
            <HeartPulse size={28} />
          </div>

          <h1 className="auth-title" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Welcome Back</h1>
          <p className="auth-subtitle" style={{ margin: 0 }}>Sign in to your Healthcare Portal account</p>
        </div>

        {authError && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', padding: '0 0.85rem' }}>
              <Mail size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="email"
                className="form-control"
                placeholder="patient@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={{ border: 'none', boxShadow: 'none', padding: '0.75rem 0' }}
              />
            </div>
            {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', padding: '0 0.85rem' }}>
              <Lock size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{ border: 'none', boxShadow: 'none', padding: '0.75rem 0' }}
              />
            </div>
            {fieldErrors.password && <p className="form-error">{fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1.25rem', padding: '0.8rem', fontSize: '1rem', borderRadius: '12px' }}
            disabled={loading}
          >
            {loading ? (
              'Signing In...'
            ) : (
              <>
                <LogIn size={18} /> Sign In
              </>
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--primary-color)', fontWeight: 700, textDecoration: 'none' }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
