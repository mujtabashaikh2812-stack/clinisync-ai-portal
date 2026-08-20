import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertCircle, UserPlus, UserCheck, Stethoscope } from 'lucide-react';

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
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: role === 'doctor' ? '560px' : '480px' }}>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join the Healthcare Portal to manage care</p>

        {authError && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{authError}</span>
          </div>
        )}

        <div className="role-selector">
          <button
            type="button"
            className={`role-btn ${role === 'patient' ? 'active' : ''}`}
            onClick={() => {
              setRole('patient');
              setAuthError(null);
            }}
          >
            <UserCheck size={18} style={{ display: 'block', margin: '0 auto 0.2rem' }} />
            Patient
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'doctor' ? 'active' : ''}`}
            onClick={() => {
              setRole('doctor');
              setAuthError(null);
            }}
          >
            <Stethoscope size={18} style={{ display: 'block', margin: '0 auto 0.2rem' }} />
            Doctor
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder={role === 'doctor' ? 'Dr. Sarah Connor' : 'Jane Doe'}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={loading}
            />
            {fieldErrors.fullName && <p className="form-error">{fieldErrors.fullName}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 8 characters)</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            {fieldErrors.password && <p className="form-error">{fieldErrors.password}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number (optional)</label>
            <input
              type="tel"
              className="form-control"
              placeholder="+1 555-0199"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
            />
          </div>

          {role === 'doctor' && (
            <>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>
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
            style={{ width: '100%', marginTop: '1rem' }}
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

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
