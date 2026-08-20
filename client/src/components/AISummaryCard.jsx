import React from 'react';
import { Bot, AlertTriangle, HelpCircle, FileText, ShieldAlert } from 'lucide-react';

const MANDATORY_DISCLAIMER = "This summary is AI-generated and for informational purposes only. It is not medical advice. Please consult your doctor.";

export default function AISummaryCard({ summary, disclaimer }) {
  if (!summary) return null;

  const displayDisclaimer = disclaimer || summary.disclaimer || MANDATORY_DISCLAIMER;

  return (
    <div
      style={{
        backgroundColor: '#f0f9ff',
        border: '1px solid #bae6fd',
        borderRadius: 'var(--radius)',
        padding: '1.5rem',
        marginTop: '1rem',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0369a1' }}>
          <Bot size={22} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>AI Plain-Language Summary</h3>
        </div>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.25rem 0.6rem', borderRadius: '6px' }}>
          {summary.documentType || 'Medical Record'}
        </span>
      </div>

      {/* Key Information */}
      <div style={{ marginBottom: '1.25rem' }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <FileText size={16} color="var(--primary-color)" /> Key Findings & Summary
        </h4>
        <div style={{ fontSize: '0.875rem', color: 'var(--text-main)', whiteSpace: 'pre-line', lineHeight: 1.6, backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius)', border: '1px solid #e0f2fe' }}>
          {summary.keyInformation}
        </div>
      </div>

      {/* Flagged Values */}
      {summary.flaggedValues && (
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#b45309', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <AlertTriangle size={16} color="#f59e0b" /> Items Flagged for Awareness (Non-Diagnostic)
          </h4>
          <div style={{ fontSize: '0.875rem', color: '#78350f', whiteSpace: 'pre-line', lineHeight: 1.6, backgroundColor: '#fffbeb', padding: '0.85rem', borderRadius: 'var(--radius)', border: '1px solid #fef3c7' }}>
            {summary.flaggedValues}
          </div>
        </div>
      )}

      {/* Suggested Follow-up Questions */}
      {summary.suggestedFollowUp && (
        <div style={{ marginBottom: '1.25rem' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--secondary-color)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <HelpCircle size={16} color="var(--secondary-color)" /> Questions for Your Doctor
          </h4>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-main)', whiteSpace: 'pre-line', lineHeight: 1.6, backgroundColor: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius)', border: '1px solid #ccfbf1' }}>
            {summary.suggestedFollowUp}
          </div>
        </div>
      )}

      {/* Mandatory Non-Diagnostic Clinical Disclaimer Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.6rem',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: 'var(--radius)',
          padding: '0.85rem',
          fontSize: '0.8rem',
          color: '#991b1b',
          fontWeight: 500,
        }}
      >
        <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>{displayDisclaimer}</span>
      </div>
    </div>
  );
}
