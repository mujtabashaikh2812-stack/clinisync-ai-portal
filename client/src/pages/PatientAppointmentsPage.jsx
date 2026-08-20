import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Calendar, Clock, Stethoscope, AlertCircle, CheckCircle, XCircle, Ban } from 'lucide-react';

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (appointmentId, slotStart) => {
    setActionError(null);
    setSuccessMsg(null);

    // Frontend 2-Hour Cutoff Pre-check
    const now = new Date();
    const start = new Date(slotStart);
    if (start.getTime() - now.getTime() < 2 * 60 * 60 * 1000) {
      setActionError('Appointments cannot be cancelled within 2 hours of the scheduled time.');
      return;
    }

    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await api.patch(`/appointments/${appointmentId}/status`, { status: 'cancelled' });
      setSuccessMsg('Appointment cancelled successfully.');
      fetchAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'scheduled':
        return <span className="badge" style={{ backgroundColor: '#e0f2fe', color: '#0369a1' }}>Scheduled</span>;
      case 'confirmed':
        return <span className="badge" style={{ backgroundColor: '#ccfbf1', color: '#0f766e' }}>Confirmed</span>;
      case 'completed':
        return <span className="badge" style={{ backgroundColor: '#dcfce7', color: '#15803d' }}>Completed</span>;
      case 'cancelled':
        return <span className="badge" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>Cancelled</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={24} color="var(--primary-color)" /> My Appointments
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Track your upcoming consultations, view appointment history, or cancel visits.</p>
      </div>

      {successMsg && (
        <div className="alert alert-success">
          <CheckCircle size={18} /> <span>{successMsg}</span>
        </div>
      )}

      {actionError && (
        <div className="alert alert-danger">
          <AlertCircle size={18} /> <span>{actionError}</span>
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '3rem 1.5rem', textAlign: 'center' }}>
          <Calendar size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Appointments Yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>You haven't booked any medical consultations yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {appointments.map((appt) => {
            const doctorName = appt.doctor?.user?.fullName || 'Doctor';
            const slotStart = new Date(appt.slotStart);
            const dateStr = slotStart.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
            const timeStr = slotStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const isUpcoming = appt.status === 'scheduled' || appt.status === 'confirmed';
            const canCancel = isUpcoming && (slotStart.getTime() - new Date().getTime() >= 2 * 60 * 60 * 1000);

            return (
              <div
                key={appt.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius)',
                  padding: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{doctorName}</h3>
                    {getStatusBadge(appt.status)}
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--primary-color)', fontWeight: 600, marginBottom: '0.5rem' }}>
                    <Stethoscope size={14} style={{ display: 'inline', marginRight: '4px' }} /> {appt.doctor?.specialization}
                  </p>

                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span><Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} /> {dateStr}</span>
                    <span><Clock size={14} style={{ display: 'inline', marginRight: '4px' }} /> {timeStr}</span>
                  </div>

                  {appt.reason && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginTop: '0.5rem' }}>
                      <strong>Reason:</strong> {appt.reason}
                    </p>
                  )}

                  {appt.notes && (
                    <div style={{ marginTop: '0.5rem', backgroundColor: 'var(--primary-light)', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.85rem', color: '#0369a1' }}>
                      <strong>Doctor Notes:</strong> {appt.notes}
                    </div>
                  )}
                </div>

                {/* Cancel Action */}
                {isUpcoming && (
                  <div>
                    {canCancel ? (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ color: 'var(--error-color)', borderColor: '#fca5a5' }}
                        onClick={() => handleCancel(appt.id, appt.slotStart)}
                      >
                        <Ban size={16} /> Cancel Appointment
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Cancellation locked (&lt; 2h away)
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
