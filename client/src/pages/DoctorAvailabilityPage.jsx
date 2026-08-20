import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, Plus, Trash2, CheckCircle, AlertCircle, Save } from 'lucide-react';

const DAYS_OF_WEEK = [
  { id: 0, name: 'Sunday' },
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
];

export default function DoctorAvailabilityPage() {
  const { user } = useAuth();
  const [slots, setSlots] = useState([
    { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
    { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', slotMinutes: 30 },
  ]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMyAvailability() {
      if (!user?.id) return;
      setLoading(true);
      try {
        const res = await api.get(`/doctors/${user.id}/availability`);
        if (res.data.availability?.length > 0) {
          setSlots(
            res.data.availability.map((s) => ({
              dayOfWeek: s.dayOfWeek,
              startTime: s.startTime,
              endTime: s.endTime,
              slotMinutes: s.slotMinutes || 30,
            }))
          );
        }
      } catch (err) {
        // Fallback to default state if none configured
      } finally {
        setLoading(false);
      }
    }

    fetchMyAvailability();
  }, [user]);

  const handleAddSlot = () => {
    setSlots((prev) => [...prev, { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', slotMinutes: 30 }]);
  };

  const handleRemoveSlot = (index) => {
    setSlots((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSlotChange = (index, field, value) => {
    setSlots((prev) => {
      const updated = [...prev];
      updated[index][field] = field === 'dayOfWeek' || field === 'slotMinutes' ? Number(value) : value;
      return updated;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await api.post('/doctors/availability', { slots });
      setMessage('Availability schedule saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save availability schedule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={24} color="var(--primary-color)" /> Manage Consultation Schedule
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Configure your weekly available working hours and slot durations for patient booking.</p>
      </div>

      {message && (
        <div className="alert alert-success">
          <CheckCircle size={18} /> <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} /> <span>{error}</span>
        </div>
      )}

      <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '2rem' }}>
        <form onSubmit={handleSave}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            {slots.map((slot, index) => (
              <div
                key={index}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr)) auto',
                  gap: '0.75rem',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-color)',
                  padding: '1rem',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Day of Week</label>
                  <select
                    className="form-control"
                    value={slot.dayOfWeek}
                    onChange={(e) => handleSlotChange(index, 'dayOfWeek', e.target.value)}
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Start Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={slot.startTime}
                    onChange={(e) => handleSlotChange(index, 'startTime', e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>End Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={slot.endTime}
                    onChange={(e) => handleSlotChange(index, 'endTime', e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Slot Duration</label>
                  <select
                    className="form-control"
                    value={slot.slotMinutes}
                    onChange={(e) => handleSlotChange(index, 'slotMinutes', e.target.value)}
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleRemoveSlot(index)}
                  style={{ marginTop: '1.25rem', color: 'var(--error-color)' }}
                  title="Remove Slot"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button type="button" className="btn btn-secondary" onClick={handleAddSlot}>
              <Plus size={16} /> Add Working Shift
            </button>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving Schedule...' : 'Save Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
