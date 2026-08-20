import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, UserPlus, UserCheck, Stethoscope, HeartPulse, Mail, Lock, User, Phone } from 'lucide-react';

export default function RegisterPage() {
  const { register, authError, setAuthError } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('patient');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Doctor Specific Fields
  const [specialization, setSpecialization] = useState('General Medicine');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [fee, setFee] = useState(100);
  const [experienceYears, setExperienceYears] = useState(3);
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!fullName || fullName.length < 2) errors.fullName = 'Full name must be at least 2 characters';
    if (!email) errors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address';
    if (!password || password.length < 8) errors.password = 'Password must be at least 8 characters';

    if (role === 'doctor') {
      if (!specialization) errors.specialization = 'Specialization is required';
      if (!city) errors.city = 'City is required';
      if (!location) errors.location = 'Location/Clinic address is required';
      if (!fee || Number(fee) <= 0) errors.fee = 'Consultation fee must be greater than 0';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        fullName,
        email,
        password,
        phone,
        role,
      };

      if (role === 'doctor') {
        payload.specialization = specialization;
        payload.city = city;
        payload.location = location;
        payload.fee = Number(fee);
        payload.experienceYears = Number(experienceYears);
        payload.bio = bio;
        payload.languages = ['English'];
      }

      await register(payload);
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
        padding: '3rem 1rem',
      }}
    >
      {/* Ambient Radial Lights */}
      <div style={{ position: 'absolute', top: '-10%', right: '20%', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(52, 211, 153, 0.15) 0%, rgba(0,0,0,0) 70%)', pointerEvents: 'none' }} />

      <div
        className="auth-card"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          maxWidth: role === 'doctor' ? '580px' : '480px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* Brand Header Badge */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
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

          <h1 className="auth-title" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Create Account</h1>
          <p className="auth-subtitle" style={{ margin: 0 }}>Join the Healthcare Portal ecosystem</p>
        </div>

        {authError && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{authError}</span>
          </div>
        )}

        {/* Full Width Segmented Role Selector */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.5rem',
            backgroundColor: '#f1f5f9',
            padding: '0.35rem',
            borderRadius: '14px',
            border: '1px solid #e2e8f0',
            marginBottom: '1.75rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setRole('patient');
              setAuthError(null);
            }}
            style={{
              backgroundColor: role === 'patient' ? '#ffffff' : 'transparent',
              color: role === 'patient' ? 'var(--primary-color)' : 'var(--text-muted)',
              fontWeight: role === 'patient' ? 700 : 600,
              boxShadow: role === 'patient' ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
              borderRadius: '10px',
              padding: '0.7rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              border: 'none',
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <UserCheck size={18} color={role === 'patient' ? 'var(--primary-color)' : 'var(--text-muted)'} />
            <span>Register as Patient</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('doctor');
              setAuthError(null);
            }}
            style={{
              backgroundColor: role === 'doctor' ? '#ffffff' : 'transparent',
              color: role === 'doctor' ? 'var(--secondary-color)' : 'var(--text-muted)',
              fontWeight: role === 'doctor' ? 700 : 600,
              boxShadow: role === 'doctor' ? '0 4px 12px rgba(0,0,0,0.06)' : 'none',
              borderRadius: '10px',
              padding: '0.7rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              border: 'none',
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <Stethoscope size={18} color={role === 'doctor' ? 'var(--secondary-color)' : 'var(--text-muted)'} />
            <span>Register as Doctor</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', padding: '0 0.85rem' }}>
              <User size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="text"
                className="form-control"
                placeholder={role === 'doctor' ? 'Dr. Sarah Connor' : 'Jane Doe'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
                style={{ border: 'none', boxShadow: 'none', padding: '0.75rem 0' }}
              />
            </div>
            {fieldErrors.fullName && <p className="form-error">{fieldErrors.fullName}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', padding: '0 0.85rem' }}>
              <Mail size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="email"
                className="form-control"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                style={{ border: 'none', boxShadow: 'none', padding: '0.75rem 0' }}
              />
            </div>
            {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 8 characters)</label>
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

          <div className="form-group">
            <label className="form-label">Phone Number (optional)</label>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', padding: '0 0.85rem' }}>
              <Phone size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="tel"
                className="form-control"
                placeholder="+1 555-0199"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                style={{ border: 'none', boxShadow: 'none', padding: '0.75rem 0' }}
              />
            </div>
          </div>

          {role === 'doctor' && (
            <>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--primary-color)', fontWeight: 700 }}>
                Doctor Profile Details
              </h3>

              <div className="form-group">
                <label className="form-label">Specialization</label>
                <select
                  className="form-control"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  disabled={loading}
                >
                  <option value="General Medicine">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                </select>
                {fieldErrors.specialization && <p className="form-error">{fieldErrors.specialization}</p>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="New York"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={loading}
                  />
                  {fieldErrors.city && <p className="form-error">{fieldErrors.city}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Consultation Fee ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    disabled={loading}
                  />
                  {fieldErrors.fee && <p className="form-error">{fieldErrors.fee}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinic / Hospital Address</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="100 Medical Center Plaza"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  disabled={loading}
                />
                {fieldErrors.location && <p className="form-error">{fieldErrors.location}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Years of Experience</label>
                <input
                  type="number"
                  className="form-control"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Bio / Profile Summary</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Brief background..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={loading}
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1.25rem', padding: '0.8rem', fontSize: '1rem', borderRadius: '12px' }}
            disabled={loading}
          >
            {loading ? (
              'Creating Account...'
            ) : (
              <>
                <UserPlus size={18} /> Register as {role === 'doctor' ? 'Doctor' : 'Patient'}
              </>
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
