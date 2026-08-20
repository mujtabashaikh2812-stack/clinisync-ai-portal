import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, MapPin, DollarSign, Award, Star, Calendar } from 'lucide-react';

export default function DoctorCard({ doctor }) {
  const fullName = doctor.user?.fullName || 'Dr. Medical Provider';
  const ratingAvg = Number(doctor.ratingAvg || 0).toFixed(1);
  const ratingCount = doctor.ratingCount || 0;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius)',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      className="doctor-card"
    >
      <div>
        {/* Header: Name, Specialization, Rating */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>{fullName}</h3>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--primary-color)',
                marginTop: '0.2rem',
              }}
            >
              <Stethoscope size={14} /> {doctor.specialization}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              backgroundColor: '#fef3c7',
              color: '#b45309',
              padding: '0.25rem 0.5rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 700,
            }}
          >
            <Star size={14} fill="#b45309" />
            <span>{ratingAvg} ({ratingCount})</span>
          </div>
        </div>

        {/* Bio preview */}
        {doctor.bio && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {doctor.bio}
          </p>
        )}

        {/* Metadata Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={14} color="var(--primary-color)" />
            <span>{doctor.location}, {doctor.city}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Award size={14} color="var(--secondary-color)" />
            <span>{doctor.experienceYears} Years Experience</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <DollarSign size={14} color="var(--warning-color)" />
            <span><strong>${Number(doctor.fee).toFixed(2)}</strong> Consultation Fee</span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
        <Link to={`/doctors/${doctor.id}`} className="btn btn-secondary" style={{ flex: 1, fontSize: '0.85rem' }}>
          View Profile
        </Link>
        <Link to={`/doctors/${doctor.id}?book=true`} className="btn btn-primary" style={{ flex: 1, fontSize: '0.85rem' }}>
          <Calendar size={14} /> Book Slot
        </Link>
      </div>
    </div>
  );
}
