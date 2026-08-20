import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HeartPulse,
  Search,
  Calendar,
  ShieldCheck,
  Bot,
  UserCheck,
  Stethoscope,
  ArrowRight,
  Sparkles,
  FileText,
  Activity,
  MapPin,
  CheckCircle2,
  Lock,
  Star,
  Users,
  Award,
  Clock,
  ChevronDown,
  ChevronUp,
  Brain,
  Shield,
  Zap,
  Check,
  ShieldAlert,
  Bell,
  CheckCheck,
  Bone,
  UserPlus,
} from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Hero Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [city, setCity] = useState('');

  // Interactive Pillar Tab State
  const [activeTab, setActiveTab] = useState('booking');

  // Specialty Category Filter State
  const [activeSpecialtyFilter, setActiveSpecialtyFilter] = useState('all');

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(0);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (specialization) params.append('specialization', specialization);
    if (city) params.append('city', city);
    navigate(`/doctors?${params.toString()}`);
  };

  const handleSpecialtyClick = (spec) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/doctors?specialization=${encodeURIComponent(spec)}`);
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const specialtiesData = [
    {
      id: 'cardiology',
      name: 'Cardiology',
      icon: HeartPulse,
      accentColor: '#ef4444',
      bgColor: '#fee2e2',
      doctorCount: '42 Verified Specialists',
      startingFee: '$150',
      description: 'Comprehensive heart health, ECG reviews, blood pressure management, and cardiovascular wellness.',
      conditions: ['Heart Failure', 'Hypertension', 'Arrhythmia', 'Cholesterol'],
    },
    {
      id: 'dermatology',
      name: 'Dermatology',
      icon: Stethoscope,
      accentColor: '#d97706',
      bgColor: '#fef3c7',
      doctorCount: '38 Verified Specialists',
      startingFee: '$120',
      description: 'Clinical skin care, mole screenings, surgical dermatology, and preventative skin health.',
      conditions: ['Acne & Eczema', 'Skin Cancer Checks', 'Psoriasis', 'Rash Care'],
    },
    {
      id: 'pediatrics',
      name: 'Pediatrics',
      icon: Users,
      accentColor: '#0d9488',
      bgColor: '#ccfbf1',
      doctorCount: '29 Verified Specialists',
      startingFee: '$100',
      description: 'Compassionate pediatric healthcare, infant growth tracking, vaccinations, and adolescent wellness.',
      conditions: ['Child Wellness', 'Vaccinations', 'Growth Check', 'Pediatric Fever'],
    },
    {
      id: 'neurology',
      name: 'Neurology',
      icon: Brain,
      accentColor: '#0284c7',
      bgColor: '#e0f2fe',
      doctorCount: '25 Verified Specialists',
      startingFee: '$160',
      description: 'Brain, nerve, and spinal conditions with expert board-certified neurologists.',
      conditions: ['Migraines', 'Nerve Pain', 'Memory & Seizures', 'Spine Health'],
    },
    {
      id: 'orthopedics',
      name: 'Orthopedics',
      icon: Bone,
      accentColor: '#8b5cf6',
      bgColor: '#f3e8ff',
      doctorCount: '31 Verified Specialists',
      startingFee: '$140',
      description: 'Joint replacement, sports injury recovery, bone fractures, and physical rehabilitation.',
      conditions: ['Joint Pain', 'Sports Injuries', 'Fractures', 'Arthritis'],
    },
    {
      id: 'general',
      name: 'General Practice',
      icon: Activity,
      accentColor: '#ec4899',
      bgColor: '#fce7f3',
      doctorCount: '55 Verified Specialists',
      startingFee: '$90',
      description: 'Primary medical care, annual wellness physicals, lab orders, and routine health checks.',
      conditions: ['Annual Checkup', 'Flu & Fever', 'Blood Tests', 'Prescriptions'],
    },
  ];

  const filteredSpecialties = activeSpecialtyFilter === 'all'
    ? specialtiesData
    : specialtiesData.filter((s) => s.id === activeSpecialtyFilter);

  const faqs = [
    {
      q: 'How does atomic appointment booking work?',
      a: 'Our portal uses database-level reservation logic. When you book a slot, the system instantly reserves it in real time, preventing any double-booking even if multiple patients attempt to book the exact same time slot.',
    },
    {
      q: 'Are my medical document uploads private and secure?',
      a: 'Yes! Documents are stored in private access-controlled vaults. Viewing files generates a 15-minute short-lived signed access URL that automatically expires to protect your privacy.',
    },
    {
      q: 'How does the AI Medical Report Summarizer work?',
      a: 'Our AI microservice extracts key findings, non-diagnostic flagged values, and suggested follow-up questions from lab reports. Every summary features a mandatory clinical disclaimer for patient safety.',
    },
    {
      q: 'Can I cancel or reschedule an appointment?',
      a: 'Patients can cancel appointments up to 2 hours before the scheduled time directly from their personal dashboard.',
    },
  ];

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', margin: '-1rem -1rem 0 -1rem' }}>
      
      {/* 1. HERO SECTION WITH SPLIT SHOWCASE */}
      <section
        style={{
          background: 'radial-gradient(circle at 80% 20%, #0369a1 0%, #0f172a 50%, #070e1b 100%)',
          color: '#ffffff',
          padding: '5rem 1.5rem 6rem 1.5rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '3.5rem', alignItems: 'center' }}>
          
          {/* Left Column: Headline & Interactive Search */}
          <div>
            {/* Animated Trust Badge */}
            <div
              className="pulse-badge"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.6rem',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: '#38bdf8',
                padding: '0.45rem 1.25rem',
                borderRadius: '30px',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '1.75rem',
              }}
            >
              <span className="pulse-dot" /> Live Digital Health & Appointment Portal
            </div>

            <h1
              style={{
                fontSize: '3.4rem',
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                marginBottom: '1.25rem',
              }}
            >
              Healthcare <br />
              <span style={{ background: 'linear-gradient(90deg, #38bdf8 0%, #34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Redefined for Excellence
              </span>
            </h1>

            <p
              style={{
                fontSize: '1.15rem',
                color: '#94a3b8',
                lineHeight: 1.65,
                marginBottom: '2.25rem',
                maxWidth: '560px',
              }}
            >
              Search top board-certified medical specialists, book real-time conflict-free consultations, manage private encrypted records, and view instant AI lab insights.
            </p>

            {/* Embedded Multi-Field Search Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '1.25rem',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
                color: 'var(--text-main)',
                marginBottom: '1.75rem',
              }}
            >
              <form onSubmit={handleHeroSearch} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '10px', padding: '0.65rem 0.85rem', border: '1px solid #e2e8f0' }}>
                    <Search size={16} color="var(--primary-color)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                    <input
                      type="text"
                      placeholder="Doctor or condition..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.875rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '10px', padding: '0.65rem 0.85rem', border: '1px solid #e2e8f0' }}>
                    <Stethoscope size={16} color="var(--primary-color)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                    <select
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.875rem', cursor: 'pointer' }}
                    >
                      <option value="">All Specialties</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Neurology">Neurology</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: '10px', padding: '0.65rem 0.85rem', border: '1px solid #e2e8f0' }}>
                    <MapPin size={16} color="var(--primary-color)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
                    <input
                      type="text"
                      placeholder="City e.g. New York..."
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.875rem' }}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.9rem' }}>
                    <Search size={16} /> Search
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Specialty Pill Tags */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#94a3b8' }}>
              <span>Popular:</span>
              {['Cardiology', 'Dermatology', 'Pediatrics'].map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => handleSpecialtyClick(spec)}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#e2e8f0',
                    padding: '0.2rem 0.65rem',
                    borderRadius: '15px',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {spec}
                </button>
              ))}
            </div>

          </div>

          {/* Right Column: Floating Interactive Healthcare Widget */}
          <div style={{ position: 'relative' }}>
            
            {/* Main Glass Widget Box */}
            <div
              className="glass-dark"
              style={{
                borderRadius: '24px',
                padding: '2rem',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                position: 'relative',
                zIndex: 2,
              }}
            >
              {/* Widget Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <HeartPulse size={24} color="#38bdf8" />
                  <div>
                    <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Portal Live Status</strong>
                    <span style={{ fontSize: '0.75rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span className="pulse-dot" style={{ width: '6px', height: '6px' }} /> 14 Specialists Online
                    </span>
                  </div>
                </div>

                <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '0.25rem 0.6rem', borderRadius: '12px', fontWeight: 600 }}>
                  Active Care
                </span>
              </div>

              {/* Doctor Visit Card Preview */}
              <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '14px', padding: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#0284c7', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
                    DA
                  </div>
                  <div>
                    <strong style={{ color: '#ffffff', fontSize: '0.95rem', display: 'block' }}>Dr. Alice Cardiology</strong>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Next Available Slot: Today 10:30 AM</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.85rem', paddingTop: '0.65rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', fontSize: '0.8rem' }}>
                  <span style={{ color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <CheckCircle2 size={13} /> Instant Slot Guaranteed
                  </span>
                  <span style={{ color: '#f59e0b', fontWeight: 700 }}>$150.00</span>
                </div>
              </div>

              {/* AI Report Summary Pill Preview */}
              <div style={{ backgroundColor: 'rgba(13, 148, 136, 0.15)', border: '1px solid rgba(13, 148, 136, 0.3)', borderRadius: '14px', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#2dd4bf', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 700 }}>
                  <Bot size={16} /> AI Medical Summary Ready
                </div>
                <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                  "CBC & Glucose markers within normal reference range. Vitamin D flagged for physician review."
                </p>
              </div>

            </div>

            {/* Floating Metric Card 1 */}
            <div
              className="floating-card-1 glass-card"
              style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                borderRadius: '14px',
                padding: '0.85rem 1.1rem',
                boxShadow: '0 15px 30px rgba(0,0,0,0.2)',
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
              }}
            >
              <div style={{ backgroundColor: '#fef3c7', padding: '0.4rem', borderRadius: '8px', color: '#b45309' }}>
                <Star size={18} fill="#b45309" />
              </div>
              <div>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'block' }}>4.9 / 5.0</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>2,400+ Patient Reviews</span>
              </div>
            </div>

            {/* Floating Metric Card 2 */}
            <div
              className="floating-card-2 glass-card"
              style={{
                position: 'absolute',
                bottom: '-25px',
                left: '-20px',
                borderRadius: '14px',
                padding: '0.85rem 1.1rem',
                boxShadow: '0 15px 30px rgba(0,0,0,0.2)',
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
              }}
            >
              <div style={{ backgroundColor: '#e0f2fe', padding: '0.4rem', borderRadius: '8px', color: '#0369a1' }}>
                <Lock size={18} />
              </div>
              <div>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'block' }}>100% Private</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>15-Min Signed URLs</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 2. STATS BAR */}
      <section style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-color)', padding: '2.5rem 1.5rem' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          <div>
            <h3 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.2rem' }}>15,000+</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Patients Consulted</p>
          </div>

          <div>
            <h3 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--secondary-color)', marginBottom: '0.2rem' }}>250+</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Board-Certified Doctors</p>
          </div>

          <div>
            <h3 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--warning-color)', marginBottom: '0.2rem' }}>99.8%</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>On-Time Consultation Rate</p>
          </div>

          <div>
            <h3 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0284c7', marginBottom: '0.2rem' }}>100%</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>Private Document Security</p>
          </div>
        </div>
      </section>

      {/* 3. REDESIGNED & ENHANCED CLINICAL SPECIALTIES SHOWCASE */}
      <section style={{ padding: '5.5rem 1.5rem', maxWidth: '1140px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.35rem 0.9rem',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 700,
              marginBottom: '1rem',
            }}
          >
            <Stethoscope size={14} /> Expert Clinical Departments
          </div>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.6rem', letterSpacing: '-0.02em' }}>
            Browse Top Medical Specialties
          </h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto' }}>
            Book appointments directly with verified board-certified physicians, surgeons, and specialists.
          </p>
        </div>

        {/* Category Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          <button
            type="button"
            className={`btn ${activeSpecialtyFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSpecialtyFilter('all')}
            style={{ borderRadius: '20px', fontSize: '0.85rem' }}
          >
            All Departments
          </button>
          {specialtiesData.map((spec) => (
            <button
              key={spec.id}
              type="button"
              className={`btn ${activeSpecialtyFilter === spec.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveSpecialtyFilter(spec.id)}
              style={{ borderRadius: '20px', fontSize: '0.85rem' }}
            >
              {spec.name}
            </button>
          ))}
        </div>

        {/* Specialty Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem' }}>
          {filteredSpecialties.map((spec) => {
            const IconComp = spec.icon;
            return (
              <div
                key={spec.id}
                onClick={() => handleSpecialtyClick(spec.name)}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: '20px',
                  padding: '2rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                className="specialty-card"
              >
                <div>
                  {/* Top Bar: Icon Container + Doctor Count Pill */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '14px',
                        backgroundColor: spec.bgColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: spec.accentColor,
                        boxShadow: `0 4px 12px ${spec.accentColor}25`,
                      }}
                    >
                      <IconComp size={28} />
                    </div>

                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: '#f1f5f9',
                        color: 'var(--text-muted)',
                        padding: '0.3rem 0.7rem',
                        borderRadius: '20px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      {spec.doctorCount}
                    </span>
                  </div>

                  {/* Title & Starting Fee Tag */}
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>{spec.name}</h3>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: spec.accentColor }}>
                      From {spec.startingFee}
                    </span>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                    {spec.description}
                  </p>

                  {/* Key Conditions Tags */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.5rem' }}>
                    {spec.conditions.map((cond, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          backgroundColor: '#f8fafc',
                          color: '#475569',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        {cond}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Link */}
                <div style={{ paddingTop: '1rem', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--primary-color)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    Browse {spec.name} Specialists
                  </span>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ArrowRight size={16} />
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* 4. INTERACTIVE FEATURE TABBED SHOWCASE */}
      <section style={{ backgroundColor: '#ffffff', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              Built for Clinical Excellence & Patient Safety
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '640px', margin: '0 auto' }}>
              Explore the four core engineering pillars powering our digital portal.
            </p>
          </div>

          {/* Tab Selector Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            <button
              type="button"
              className={`btn ${activeTab === 'booking' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('booking')}
            >
              <Zap size={16} /> Atomic Booking
            </button>

            <button
              type="button"
              className={`btn ${activeTab === 'vault' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('vault')}
            >
              <Shield size={16} /> Encrypted Document Vault
            </button>

            <button
              type="button"
              className={`btn ${activeTab === 'ai' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('ai')}
            >
              <Bot size={16} /> AI Report Insights
            </button>

            <button
              type="button"
              className={`btn ${activeTab === 'reminders' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('reminders')}
            >
              <Clock size={16} /> Automated Reminders
            </button>
          </div>

          {/* Active Tab Visual Card (Clean & Professional) */}
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '3rem 2.5rem', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.03)' }}>
            {activeTab === 'booking' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
                <div>
                  <span className="badge badge-patient" style={{ marginBottom: '1rem' }}>Double-Booking Prevention</span>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                    Atomic Slot Reservation Guarantee
                  </h3>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Our system enforces database-level conflict management. When you pick a 30-minute slot, the reservation is locked instantly in real-time, preventing double-bookings even during simultaneous requests.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d' }}><Check size={16} /> Real-time availability generator</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d' }}><Check size={16} /> 2-hour patient cancellation rule</span>
                  </div>
                </div>

                {/* Visual Pipeline Showcase */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.75rem', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                    <Calendar size={22} color="var(--primary-color)" />
                    <div>
                      <strong style={{ fontSize: '0.95rem', display: 'block' }}>Conflict-Free Scheduling</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-Time Slot Lock</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ecfdf5', border: '1px solid #6ee7b7', padding: '0.75rem', borderRadius: '10px', fontSize: '0.85rem', color: '#065f46' }}>
                      <span>10:00 AM - 10:30 AM</span>
                      <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}><CheckCheck size={14} /> Confirmed Slot</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', padding: '0.75rem', borderRadius: '10px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <span>10:30 AM - 11:00 AM</span>
                      <span style={{ fontWeight: 600 }}>Available</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'vault' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
                <div>
                  <span className="badge badge-doctor" style={{ marginBottom: '1rem' }}>Zero Public Exposure</span>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                    Private Vault & 15-Minute Signed URLs
                  </h3>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Your uploaded medical records are stored in encrypted private vaults. Viewing a report generates a short-lived signed access URL that automatically expires after 15 minutes.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e' }}><Check size={16} /> Server-side PDF, JPG & PNG validation</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e' }}><Check size={16} /> Strict patient data access isolation</span>
                  </div>
                </div>

                {/* Visual Pipeline Showcase */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.75rem', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                    <Lock size={22} color="var(--secondary-color)" />
                    <div>
                      <strong style={{ fontSize: '0.95rem', display: 'block' }}>Signed Token Security</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Auto-Expires in 15 Minutes</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', backgroundColor: '#e0f2fe', border: '1px solid #bae6fd', padding: '0.85rem', borderRadius: '10px', fontSize: '0.85rem', color: '#0369a1' }}>
                    <FileText size={20} />
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block' }}>Blood_Test_Results.pdf</strong>
                      <span style={{ fontSize: '0.75rem', color: '#0284c7' }}>Protected • Encrypted Token Active</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
                <div>
                  <span className="badge badge-admin" style={{ marginBottom: '1rem' }}>Assistive AI Microservice</span>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                    Plain-Language AI Report Insights
                  </h3>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Our AI microservice translates complex medical jargon into clear key findings, non-diagnostic flagged values, and questions to ask during your next consultation.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}><Check size={16} /> Persistent non-diagnostic clinical disclaimer banner</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#b45309' }}><Check size={16} /> Complete raw output audit logging</span>
                  </div>
                </div>

                {/* Visual Pipeline Showcase */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.75rem', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <Bot size={22} color="var(--warning-color)" />
                    <div>
                      <strong style={{ fontSize: '0.95rem', display: 'block' }}>AI Plain-Language Summary</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assistive Clinical Insights</span>
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fef3c7', padding: '0.85rem', borderRadius: '10px', fontSize: '0.8rem', color: '#78350f', marginBottom: '0.75rem' }}>
                    <strong>Flagged Values:</strong> Vitamin D measured at 24 ng/mL (Flagged for doctor review, not a diagnosis).
                  </div>

                  <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', padding: '0.65rem', borderRadius: '8px', fontSize: '0.75rem', color: '#991b1b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <ShieldAlert size={14} /> Informational only. Not medical advice.
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reminders' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
                <div>
                  <span className="badge badge-patient" style={{ marginBottom: '1rem' }}>Automated Reminders</span>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                    24-Hour Visit Notifications
                  </h3>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Background scheduled job service inspecting upcoming visits in the next 24 hours and creating automated in-app notifications for patients and doctors.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', fontWeight: 600 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d' }}><Check size={16} /> In-app notification inbox & read receipts</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#15803d' }}><Check size={16} /> Zero missed appointment reminders</span>
                  </div>
                </div>

                {/* Visual Pipeline Showcase */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.75rem', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
                    <Bell size={22} color="var(--primary-color)" />
                    <div>
                      <strong style={{ fontSize: '0.95rem', display: 'block' }}>Upcoming Visit Reminder</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automated In-App Notification</span>
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#e0f2fe', border: '1px solid #bae6fd', padding: '0.85rem', borderRadius: '10px', fontSize: '0.85rem', color: '#0369a1' }}>
                    <strong>Appointment Today at 10:00 AM</strong>
                    <div style={{ fontSize: '0.78rem', color: '#0284c7', marginTop: '2px' }}>With Dr. Alice Cardiology (77 Heart & Vascular Plaza)</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. VERIFIED PATIENT REVIEWS */}
      <section style={{ backgroundColor: '#ffffff', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              Trusted by Patients & Caregivers
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
              Read verified feedback from patients who booked consultations through the portal.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.75rem' }}>
            
            {/* Review 1 */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.75rem' }}>
              <div style={{ display: 'flex', gap: '3px', color: '#f59e0b', marginBottom: '0.85rem' }}>
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} fill="#f59e0b" />)}
              </div>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                "Booking a Cardiology slot was instant! No waiting on hold, and receiving the AI report summary before my doctor visit helped me ask the right questions."
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#e0f2fe', color: '#0369a1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                  JP
                </div>
                <div>
                  <strong style={{ fontSize: '0.9rem', display: 'block', color: 'var(--text-main)' }}>Jane Patient</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <CheckCircle2 size={12} color="#10b981" /> Verified Visit • New York
                  </span>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.75rem' }}>
              <div style={{ display: 'flex', gap: '3px', color: '#f59e0b', marginBottom: '0.85rem' }}>
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} fill="#f59e0b" />)}
              </div>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                "The private document vault gives me peace of mind. Knowing my medical PDFs are protected behind short-lived signed tokens is fantastic."
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#ccfbf1', color: '#0f766e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                  SC
                </div>
                <div>
                  <strong style={{ fontSize: '0.9rem', display: 'block', color: 'var(--text-main)' }}>Sarah Connor</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <CheckCircle2 size={12} color="#10b981" /> Verified Visit • Los Angeles
                  </span>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div style={{ backgroundColor: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '1.75rem' }}>
              <div style={{ display: 'flex', gap: '3px', color: '#f59e0b', marginBottom: '0.85rem' }}>
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} fill="#f59e0b" />)}
              </div>
              <p style={{ fontSize: '0.925rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                "Managing patient appointments and weekly availability schedules is smooth. The clean dashboard saves our clinic hours of administrative work."
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                  MS
                </div>
                <div>
                  <strong style={{ fontSize: '0.9rem', display: 'block', color: 'var(--text-main)' }}>Michael Scott</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <CheckCircle2 size={12} color="#10b981" /> Verified Visit • Chicago
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section style={{ padding: '5rem 1.5rem', maxWidth: '840px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            Frequently Asked Questions
          </h2>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
            Everything you need to know about booking, security, and AI features.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
              }}
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                style={{
                  width: '100%',
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: 'var(--text-main)',
                }}
              >
                <span>{faq.q}</span>
                {openFaq === idx ? <ChevronUp size={20} color="var(--primary-color)" /> : <ChevronDown size={20} color="var(--text-muted)" />}
              </button>

              {openFaq === idx && (
                <div style={{ padding: '0 1.5rem 1.25rem 1.5rem', fontSize: '0.925rem', color: 'var(--text-muted)', lineHeight: 1.6, borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 7. CALL TO ACTION (CTA) */}
      <section style={{ padding: '0 1.5rem 5rem 1.5rem', maxWidth: '1140px', margin: '0 auto' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 100%)',
            color: '#ffffff',
            borderRadius: '24px',
            padding: '4rem 2.5rem',
            textAlign: 'center',
            boxShadow: '0 20px 40px rgba(2, 132, 199, 0.25)',
          }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>
            Ready to Prioritize Your Health?
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#e0f2fe', maxWidth: '600px', margin: '0 auto 2.25rem', lineHeight: 1.6 }}>
            Join thousands of patients receiving top-rated medical care and instant appointment scheduling today.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/doctors" className="btn btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '1rem', backgroundColor: '#ffffff', color: '#0369a1' }}>
              <Search size={18} /> Find a Doctor Now
            </Link>
            {!user && (
              <Link to="/register" className="btn btn-secondary" style={{ padding: '0.85rem 2rem', fontSize: '1rem', backgroundColor: 'transparent', color: '#ffffff', borderColor: '#ffffff' }}>
                Create Free Account
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer style={{ backgroundColor: '#0f172a', color: '#94a3b8', borderTop: '1px solid #1e293b', padding: '3.5rem 1.5rem 2rem 1.5rem' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2.5rem', marginBottom: '3rem' }}>
          
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffffff', fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              <HeartPulse size={24} color="#38bdf8" /> AI HealthCare Portal
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
              Comprehensive digital appointment & patient portal connecting doctors and patients with intelligent clinical care tools.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Navigation</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <Link to="/doctors" style={{ color: '#94a3b8', textDecoration: 'none' }}>Find Specialists</Link>
              <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none' }}>Sign In</Link>
              <Link to="/register" style={{ color: '#94a3b8', textDecoration: 'none' }}>Create Account</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Clinical Disclaimer</h4>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
              AI lab summaries are assistive and for informational purposes only. It does not constitute medical advice. Always consult your healthcare provider.
            </p>
          </div>

        </div>

        <div style={{ maxWidth: '1140px', margin: '0 auto', borderTop: '1px solid #1e293b', paddingTop: '1.75rem', textAlign: 'center', fontSize: '0.85rem' }}>
          © {new Date().getFullYear()} AI HealthCare Portal. Built with clinical integrity and privacy compliance.
        </div>
      </footer>

    </div>
  );
}
