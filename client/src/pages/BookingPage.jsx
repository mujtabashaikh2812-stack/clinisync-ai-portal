import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Calendar, Clock, CheckCircle, AlertCircle, ArrowLeft, Stethoscope, User } from 'lucide-react';

export default function BookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');

  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [conflictError, setConflictError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Fetch Doctor Profile
  useEffect(() => {
    async function fetchDoctor() {
      try {
        const res = await api.get(`/doctors/${doctorId}`);
        setDoctor(res.data.doctor);
      } catch (err) {
        setConflictError('Doctor profile not found.');
      } finally {
        setLoadingDoctor(false);
      }
    }
    fetchDoctor();
  }, [doctorId]);

  // Fetch Available Slots for selected date
  const fetchSlots = useCallback(async () => {
    if (!doctorId || !selectedDate) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    try {
      const res = await api.get(`/appointments/slots?doctorId=${doctorId}&date=${selectedDate}`);
      setSlots(res.data.slots || []);
    } catch (err) {
      console.error('Fetch slots error:', err);
    } finally {
      setLoadingSlots(false);
    }
  }, [doctorId, selectedDate]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setBooking(true);
    setConflictError(null);
    setSuccessMessage(null);

    try {
      await api.post('/appointments', {
        doctorId: doctor.id,
        slotStart: selectedSlot.slotStart,
        reason,
      });

      setSuccessMessage('Appointment successfully booked!');
      setTimeout(() => {
        navigate('/appointments');
      }, 1500);
    } catch (err) {
      if (err.response?.status === 409) {
        setConflictError('This slot was just booked by another patient! Please select another time slot.');
        fetchSlots(); // Refresh slot availability
      } else {
        setConflictError(err.response?.data?.message || 'Failed to book appointment. Please try again.');
      }
    } finally {
      setBooking(false);
    }
  };

  const doctorName = doctor?.user?.fullName || 'Doctor';

  return (
    <div className="dashboard-container">
      <Link to={`/doctors/${doctorId}`} className="btn btn-secondary" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Doctor Profile
      </Link>

      {loadingDoctor ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading doctor information...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {/* Doctor Info Card */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.75rem', height: 'fit-content' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-color)', textTransform: 'uppercase' }}>
              <Stethoscope size={14} style={{ display: 'inline', marginRight: '4px' }} /> {doctor?.specialization}
            </span>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.2rem', marginBottom: '0.5rem' }}>{doctorName}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              {doctor?.location}, {doctor?.city}
            </p>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Consultation Fee:</span>
                <strong>${Number(doctor?.fee).toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Experience:</span>
                <strong>{doctor?.experienceYears} Years</strong>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={20} color="var(--primary-color)" /> Select Date & Time Slot
            </h2>

            {successMessage && (
              <div className="alert alert-success">
                <CheckCircle size={18} /> <span>{successMessage}</span>
              </div>
            )}

            {conflictError && (
              <div className="alert alert-danger">
                <AlertCircle size={18} /> <span>{conflictError}</span>
              </div>
            )}

            <form onSubmit={handleBooking}>
              {/* Date Selection */}
              <div className="form-group">
                <label className="form-label">Consultation Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  disabled={booking}
                />
              </div>

              {/* Time Slots Grid */}
              <div className="form-group">
                <label className="form-label">Available Time Slots</label>
                {loadingSlots ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading time slots...</p>
                ) : slots.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius)' }}>
                    No slots available on this date. Please pick another date.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.6rem', maxHeight: '200px', overflowY: 'auto', padding: '0.2rem' }}>
                    {slots.map((slot) => {
                      const startTimeStr = new Date(slot.slotStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      const isSelected = selectedSlot?.slotStart === slot.slotStart;

                      return (
                        <button
                          key={slot.slotStart}
                          type="button"
                          disabled={!slot.isAvailable || booking}
                          onClick={() => setSelectedSlot(slot)}
                          style={{
                            padding: '0.6rem 0.4rem',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            borderRadius: 'var(--radius)',
                            border: '1px solid',
                            borderColor: isSelected ? 'var(--primary-color)' : slot.isAvailable ? 'var(--border-color)' : '#cbd5e1',
                            backgroundColor: isSelected ? 'var(--primary-light)' : slot.isAvailable ? '#ffffff' : '#f1f5f9',
                            color: isSelected ? 'var(--primary-color)' : slot.isAvailable ? 'var(--text-main)' : '#94a3b8',
                            cursor: slot.isAvailable ? 'pointer' : 'not-allowed',
                            textDecoration: slot.isAvailable ? 'none' : 'line-through',
                          }}
                        >
                          {startTimeStr}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Reason Input */}
              <div className="form-group">
                <label className="form-label">Reason for Visit (optional)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Describe your symptoms or consultation reason..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={booking}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '1rem' }}
                disabled={!selectedSlot || booking}
              >
                {booking ? 'Confirming Booking...' : 'Confirm Appointment Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
