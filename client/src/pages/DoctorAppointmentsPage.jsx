import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Calendar, Clock, User, CheckCircle, FileText, AlertCircle } from 'lucide-react';

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeApptNotes, setActiveApptNotes] = useState({});

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch patient schedule.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleUpdateStatus = async (appointmentId, newStatus, notes) => {
    try {
      await api.patch(`/appointments/${appointmentId}/status`, {
        status: newStatus,
        notes: notes || undefined,
      });
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={24} color="var(--secondary-color)" /> Doctor Patient Schedule
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage patient consultations, confirm appointments, mark visits complete, and record notes.</p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Loading schedule...</p>
      ) : appointments.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '3rem 1.5rem', textAlign: 'center' }}>
          <User size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Patient Appointments</h3>
          <p style={{ color: 'var(--text-muted)' }}>You have no scheduled patient consultations at this time.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {appointments.map((appt) => {
            const patientName = appt.patient?.fullName || 'Patient';
            const slotStart = new Date(appt.slotStart);
            const dateStr = slotStart.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
            const timeStr = slotStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={appt.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius)',
                  padding: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{patientName}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{appt.patient?.email} • {appt.patient?.phone || 'No phone'}</p>
                    
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                      <span><Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} /> {dateStr}</span>
                      <span><Clock size={14} style={{ display: 'inline', marginRight: '4px' }} /> {timeStr}</span>
                    </div>

                    {appt.reason && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginTop: '0.4rem' }}>
                        <strong>Reason:</strong> {appt.reason}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {appt.status === 'scheduled' && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ fontSize: '0.85rem' }}
                        onClick={() => handleUpdateStatus(appt.id, 'confirmed')}
                      >
                        Confirm Visit
                      </button>
                    )}
                    {appt.status === 'confirmed' && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ backgroundColor: 'var(--secondary-color)', fontSize: '0.85rem' }}
                        onClick={() => handleUpdateStatus(appt.id, 'completed', activeApptNotes[appt.id])}
                      >
                        Mark Completed
                      </button>
                    )}
                    <span className="badge" style={{ alignSelf: 'center', textTransform: 'capitalize' }}>
                      {appt.status}
                    </span>
                  </div>
                </div>

                {/* Consultation Notes Section */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <label className="form-label" style={{ fontSize: '0.85rem' }}>
                    <FileText size={14} style={{ display: 'inline', marginRight: '4px' }} /> Consultation Notes
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Add patient diagnosis summary or doctor notes..."
                      value={activeApptNotes[appt.id] !== undefined ? activeApptNotes[appt.id] : appt.notes || ''}
                      onChange={(e) => setActiveApptNotes({ ...activeApptNotes, [appt.id]: e.target.value })}
                    />
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem' }}
                      onClick={() => handleUpdateStatus(appt.id, appt.status, activeApptNotes[appt.id])}
                    >
                      Save Notes
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
