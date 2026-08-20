import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Stethoscope, MapPin, DollarSign, Award, Star, Clock, ArrowLeft, Calendar } from 'lucide-react';

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function DoctorDetailPage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDoctor() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/doctors/${id}`);
        setDoctor(res.data.doctor);
      } catch (err) {
        setError(err.response?.data?.message || 'Doctor profile not found.');
      } finally {
        setLoading(false);
      }
    }

    fetchDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className="dashboard-container">
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '3rem' }}>Loading doctor details...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="dashboard-container">
        <div className="alert alert-danger" style={{ marginTop: '2rem' }}>
          <strong>Error:</strong> {error || 'Doctor profile not found.'}
        </div>
        <Link to="/doctors" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Back to Doctor Search
        </Link>
      </div>
    );
  }

  const fullName = doctor.user?.fullName || 'Dr. Specialist';

  return (
    <div className="dashboard-container">
      <Link to="/doctors" className="btn btn-secondary" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
        <ArrowLeft size={16} /> Back to Search
      </Link>

      <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-color)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <Stethoscope size={14} style={{ display: 'inline', marginRight: '4px' }} /> {doctor.specialization}
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.2rem', color: 'var(--text-main)' }}>{fullName}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              {doctor.location}, {doctor.city}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '1.1rem', fontWeight: 700, color: '#b45309', justifyContent: 'flex-end' }}>
              <Star size={18} fill="#b45309" /> {Number(doctor.ratingAvg || 0).toFixed(1)} ({doctor.ratingCount || 0} reviews)
            </div>
            <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '0.4rem', marginBottom: '1rem' }}>
              ${Number(doctor.fee).toFixed(2)} <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)' }}>/ visit</span>
            </p>

            <Link to={`/book/${doctor.id}`} className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
              <Calendar size={16} /> Book Appointment Slot
            </Link>
          </div>
        </div>

        {/* Bio */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>About Dr. {fullName.split(' ').pop()}</h3>
          <p style={{ color: 'var(--text-main)', lineHeight: 1.6 }}>
            {doctor.bio || 'No biographic description provided.'}
          </p>
        </div>

        {/* Key Info Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', backgroundColor: 'var(--bg-color)', padding: '1.25rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Experience</span>
            <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{doctor.experienceYears} Years</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>City / Location</span>
            <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{doctor.city}</strong>
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Languages</span>
            <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
              {doctor.languages?.length ? doctor.languages.join(', ') : 'English'}
            </strong>
          </div>
        </div>

        {/* Availability Schedule */}
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clock size={18} color="var(--primary-color)" /> Working Hours & Availability
          </h3>

          {!doctor.availability || doctor.availability.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No consultation hours configured by provider yet.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
              {doctor.availability.map((slot) => (
                <div key={slot.id} style={{ border: '1px solid var(--border-color)', padding: '0.75rem', borderRadius: 'var(--radius)', fontSize: '0.85rem' }}>
                  <strong>{DAYS_OF_WEEK[slot.dayOfWeek]}</strong>
                  <p style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {slot.startTime} - {slot.endTime} ({slot.slotMinutes} mins)
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
