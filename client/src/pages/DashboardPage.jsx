import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Calendar,
  Clock,
  UserCheck,
  Stethoscope,
  ShieldCheck,
  FileText,
  Bell,
  Star,
  Users,
  Search,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Lock,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // RBAC interactive test state
  const [rbacResult, setRbacResult] = useState(null);

  useEffect(() => {
    async function fetchDashboard() {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const endpoint = user.role === 'patient' ? '/dashboard/patient' : '/dashboard/doctor';
        if (user.role === 'admin') {
          setLoading(false);
          return;
        }
        const res = await api.get(endpoint);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [user]);

  const testRbacEndpoint = async (endpoint) => {
    setRbacResult(null);
    try {
      const res = await api.get(`/auth/${endpoint}`);
      setRbacResult({ success: true, endpoint, status: res.status, message: res.data.message });
    } catch (err) {
      setRbacResult({ success: false, endpoint, status: err.response?.status || 500, message: err.response?.data?.message || err.message });
    }
  };

  return (
    <div className="dashboard-container">
      {/* Welcome Header */}
      <div className="welcome-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Welcome back, {user?.fullName}!
            </h1>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Logged in as <strong>{user?.email}</strong>
            </p>
          </div>
          <span className={`badge badge-${user?.role}`}>
            {user?.role === 'patient' && <UserCheck size={14} style={{ display: 'inline', marginRight: '4px' }} />}
            {user?.role === 'doctor' && <Stethoscope size={14} style={{ display: 'inline', marginRight: '4px' }} />}
            {user?.role === 'admin' && <ShieldCheck size={14} style={{ display: 'inline', marginRight: '4px' }} />}
            {user?.role} Portal
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      {/* PATIENT DASHBOARD */}
      {user?.role === 'patient' && (
        <>
          {/* Next Appointment Hero Card */}
          {data?.nextAppointment && (
            <div
              style={{
                backgroundColor: 'var(--primary-color)',
                color: '#ffffff',
                borderRadius: 'var(--radius)',
                padding: '1.75rem',
                marginBottom: '2rem',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)',
              }}
            >
              <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', opacity: 0.9 }}>
                Upcoming Consultation
              </span>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                    {data.nextAppointment.doctor?.user?.fullName || 'Doctor Consultation'}
                  </h2>
                  <p style={{ opacity: 0.9, fontSize: '0.9rem', marginTop: '0.2rem' }}>
                    <Stethoscope size={14} style={{ display: 'inline', marginRight: '4px' }} />
                    {data.nextAppointment.doctor?.specialization}
                  </p>
                  <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.9rem', opacity: 0.95 }}>
                    <span><Calendar size={15} style={{ display: 'inline', marginRight: '4px' }} /> {new Date(data.nextAppointment.slotStart).toLocaleDateString()}</span>
                    <span><Clock size={15} style={{ display: 'inline', marginRight: '4px' }} /> {new Date(data.nextAppointment.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <Link to="/appointments" className="btn btn-secondary" style={{ backgroundColor: '#ffffff', color: 'var(--primary-color)', fontWeight: 700 }}>
                  View Visit Details <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}

          {/* Patient Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Upcoming Visits</span>
                <Calendar size={20} color="var(--primary-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.upcomingAppointmentsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Completed Visits</span>
                <CheckCircle size={20} color="var(--secondary-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.completedAppointmentsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Medical Documents</span>
                <FileText size={20} color="var(--primary-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.documentsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Alerts / Notifications</span>
                <Bell size={20} color="var(--warning-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.unreadNotificationsCount || 0}
              </h3>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--primary-color)' }}>
                <Search size={18} style={{ display: 'inline', marginRight: '6px' }} /> Discover Doctors
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Search specialists by medical area, location, fee, or experience to book care.
              </p>
              <Link to="/doctors" className="btn btn-primary" style={{ width: '100%' }}>
                Find Specialists
              </Link>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--secondary-color)' }}>
                <Calendar size={18} style={{ display: 'inline', marginRight: '6px' }} /> My Appointments
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Review past medical history, consultation notes, or cancel upcoming visits.
              </p>
              <Link to="/appointments" className="btn btn-secondary" style={{ width: '100%' }}>
                Manage Appointments
              </Link>
            </div>
          </div>
        </>
      )}

      {/* DOCTOR DASHBOARD */}
      {user?.role === 'doctor' && (
        <>
          {/* Doctor Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Today's Patients</span>
                <Calendar size={20} color="var(--primary-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.todayAppointmentsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pending Confirmations</span>
                <Clock size={20} color="var(--warning-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.pendingConfirmationsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Patients Served</span>
                <Users size={20} color="var(--secondary-color)" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem' }}>
                {loading ? '...' : data?.totalPatientsCount || 0}
              </h3>
            </div>

            <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Provider Rating</span>
                <Star size={20} fill="#b45309" color="#b45309" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.5rem', color: '#b45309' }}>
                {loading ? '...' : Number(data?.ratingAvg || 0).toFixed(1)} <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)' }}>({data?.ratingCount || 0})</span>
              </h3>
            </div>
          </div>

          {/* Today's Patient Schedule Timeline */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.75rem', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} color="var(--secondary-color)" /> Today's Patient Schedule
            </h2>

            {!data?.todaySchedule || data.todaySchedule.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No patient appointments scheduled for today.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {data.todaySchedule.map((appt) => (
                  <div
                    key={appt.id}
                    style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius)',
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'var(--bg-color)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{appt.patient?.fullName}</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {new Date(appt.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Reason: {appt.reason || 'General Checkup'}
                      </p>
                    </div>
                    <span className="badge" style={{ textTransform: 'capitalize' }}>{appt.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* RBAC Verification Card */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Lock size={18} color="var(--primary-color)" /> Live RBAC Security Enforcement
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Test server-side route guards against your active token.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={() => testRbacEndpoint('doctor-only')}>
            Test Doctor Route
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => testRbacEndpoint('admin-only')}>
            Test Admin Route
          </button>
        </div>

        {rbacResult && (
          <div className={`alert ${rbacResult.success ? 'alert-success' : 'alert-danger'}`} style={{ marginTop: '1rem' }}>
            {rbacResult.success ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>
              <strong>Status {rbacResult.status}:</strong> {rbacResult.message}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
