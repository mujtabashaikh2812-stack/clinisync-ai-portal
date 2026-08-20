import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DoctorSearchPage from './pages/DoctorSearchPage';
import DoctorDetailPage from './pages/DoctorDetailPage';
import DoctorAvailabilityPage from './pages/DoctorAvailabilityPage';
import BookingPage from './pages/BookingPage';
import PatientAppointmentsPage from './pages/PatientAppointmentsPage';
import DoctorAppointmentsPage from './pages/DoctorAppointmentsPage';
import DocumentsPage from './pages/DocumentsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import {
  HeartPulse,
  LogOut,
  Search,
  Clock,
  LayoutDashboard,
  Calendar,
  FileText,
  ShieldCheck,
} from 'lucide-react';

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar" style={{ position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.95)', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <Link to="/" className="navbar-brand">
        <HeartPulse size={26} color="var(--primary-color)" />
        <span style={{ fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.25rem', color: 'var(--text-main)' }}>
          AI Health<span style={{ color: 'var(--primary-color)' }}>Care</span>
        </span>
      </Link>

      <div className="nav-links">
        <NavLink to="/doctors" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
          <Search size={16} /> Find Doctors
        </NavLink>

        {user ? (
          <>
            <NavLink to="/dashboard" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>

            {user.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none', color: user.role === 'admin' ? 'var(--warning-color)' : '' }}>
                <ShieldCheck size={16} /> Admin Panel
              </NavLink>
            )}

            {user.role === 'patient' && (
              <>
                <NavLink to="/appointments" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
                  <Calendar size={16} /> Appointments
                </NavLink>
                <NavLink to="/documents" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
                  <FileText size={16} /> Documents
                </NavLink>
              </>
            )}

            {user.role === 'doctor' && (
              <>
                <NavLink to="/doctor/appointments" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
                  <Calendar size={16} /> Patient Visits
                </NavLink>
                <NavLink to="/doctor/availability" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`} style={{ border: 'none' }}>
                  <Clock size={16} /> Schedule
                </NavLink>
              </>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--bg-color)', padding: '0.35rem 0.75rem', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
              <span className={`badge badge-${user.role}`} style={{ fontSize: '0.7rem' }}>{user.role}</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.fullName}</span>
            </div>

            <button type="button" className="btn btn-secondary" onClick={logout} title="Sign Out">
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-secondary">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-container">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/doctors" element={<DoctorSearchPage />} />
            <Route path="/doctors/:id" element={<DoctorDetailPage />} />
            
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
              <Route path="/book/:doctorId" element={<BookingPage />} />
              <Route path="/appointments" element={<PatientAppointmentsPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
              <Route path="/doctor/availability" element={<DoctorAvailabilityPage />} />
              <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
