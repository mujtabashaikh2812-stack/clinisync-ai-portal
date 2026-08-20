import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import {
  ShieldCheck,
  Users,
  UserCheck,
  Stethoscope,
  Calendar,
  CheckCircle,
  BarChart2,
  Search,
  Ban,
  Lock,
  AlertCircle,
  Activity,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data.analytics);
      setAuditLogs(res.data.recentAuditLogs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch admin analytics.');
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      params.append('page', 1);
      params.append('limit', 10);

      const res = await api.get(`/admin/users?${params.toString()}`);
      setUsers(res.data.users || []);
      setPagination(res.data.pagination || { page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      console.error('fetchUsers error:', err);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchAnalytics(), fetchUsers()]).finally(() => setLoading(false));
  }, [fetchAnalytics, fetchUsers]);

  const handleToggleStatus = async (userId, currentActive) => {
    setActionMsg(null);
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, { isActive: !currentActive });
      setActionMsg(res.data.message);
      fetchUsers();
      fetchAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={26} color="var(--warning-color)" /> Admin Operational Control Panel
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Platform-wide analytics, completion rates, specialization breakdown, and account moderation.</p>
      </div>

      {actionMsg && (
        <div className="alert alert-success">
          <CheckCircle size={18} /> <span>{actionMsg}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      {/* Analytics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Registered Users</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{analytics?.totalUsers || 0}</h3>
        </div>

        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Patients / Doctors</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem', color: 'var(--primary-color)' }}>
            {analytics?.totalPatients || 0} <span style={{ fontSize: '1rem', fontWeight: 400, color: 'var(--text-muted)' }}>/ {analytics?.totalDoctors || 0}</span>
          </h3>
        </div>

        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Appointments</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem' }}>{analytics?.totalAppointments || 0}</h3>
        </div>

        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Completion Rate</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: '0.4rem', color: 'var(--secondary-color)' }}>
            {analytics?.completionRate || 0}%
          </h3>
        </div>
      </div>

      {/* User Accounts Moderation Table */}
      <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.75rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={20} color="var(--primary-color)" /> Platform Account Moderation
          </h2>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search user name/email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '220px' }}
            />

            <select className="form-control" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="patient">Patients</option>
              <option value="doctor">Doctors</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-color)', borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem 1rem' }}>User / Email</th>
                <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>Joined Date</th>
                <th style={{ padding: '0.75rem 1rem' }}>Account Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((usr) => (
                <tr key={usr.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <strong>{usr.fullName}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{usr.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className={`badge badge-${usr.role}`}>{usr.role}</span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                    {new Date(usr.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className="badge" style={{ backgroundColor: usr.isActive ? '#dcfce7' : '#fee2e2', color: usr.isActive ? '#15803d' : '#b91c1c' }}>
                      {usr.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    {usr.role !== 'admin' && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.8rem', color: usr.isActive ? 'var(--error-color)' : 'var(--success-color)' }}
                        onClick={() => handleToggleStatus(usr.id, usr.isActive)}
                      >
                        {usr.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
