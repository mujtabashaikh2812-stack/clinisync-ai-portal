import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';

export default function DoctorSearchFilters({ filters, setFilters, onReset }) {
  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius)',
        padding: '1.5rem',
        marginBottom: '1.5rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Filter size={18} color="var(--primary-color)" /> Filter Doctors
        </h3>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
        >
          <RotateCcw size={14} /> Reset Filters
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {/* Search Term */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Search Name or Bio</label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Dr. Smith"
              value={filters.search || ''}
              onChange={(e) => handleChange('search', e.target.value)}
              style={{ paddingLeft: '2.2rem' }}
            />
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
          </div>
        </div>

        {/* Specialization */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Specialization</label>
          <select
            className="form-control"
            value={filters.specialization || ''}
            onChange={(e) => handleChange('specialization', e.target.value)}
          >
            <option value="">All Specializations</option>
            <option value="General Medicine">General Medicine</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Neurology">Neurology</option>
            <option value="Pediatrics">Pediatrics</option>
            <option value="Orthopedics">Orthopedics</option>
          </select>
        </div>

        {/* City / Location */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">City</label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. New York"
            value={filters.city || ''}
            onChange={(e) => handleChange('city', e.target.value)}
          />
        </div>

        {/* Max Consultation Fee */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Max Fee (${filters.maxFee || 500})</label>
          <input
            type="range"
            min="50"
            max="500"
            step="10"
            value={filters.maxFee || 500}
            onChange={(e) => handleChange('maxFee', e.target.value)}
            style={{ width: '100%', accentColor: 'var(--primary-color)' }}
          />
        </div>

        {/* Min Experience */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Min Experience (Years)</label>
          <select
            className="form-control"
            value={filters.minExperience || ''}
            onChange={(e) => handleChange('minExperience', e.target.value)}
          >
            <option value="">Any Experience</option>
            <option value="1">1+ Years</option>
            <option value="3">3+ Years</option>
            <option value="5">5+ Years</option>
            <option value="10">10+ Years</option>
          </select>
        </div>
      </div>
    </div>
  );
}
