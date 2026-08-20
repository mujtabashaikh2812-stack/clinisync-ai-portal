import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import AISummaryCard from '../components/AISummaryCard';
import {
  FileText,
  UploadCloud,
  File,
  Trash2,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Clock,
  ShieldCheck,
  Bot,
} from 'lucide-react';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [summarizingId, setSummarizingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/documents');
      setDocuments(res.data.documents || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch medical documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleRequestSummary = async (docId) => {
    setSummarizingId(docId);
    setError(null);
    setMessage(null);
    try {
      await api.post(`/documents/${docId}/summarize`);
      setMessage('AI summary generated successfully!');
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'AI summarization failed. Please try again.');
      fetchDocuments();
    } finally {
      setSummarizingId(null);
    }
  };

  const handleFileSelect = (file) => {
    setError(null);
    setMessage(null);
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError('Invalid file format. Please upload a PDF, JPG, or PNG document.');
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit.');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMessage('Document uploaded successfully to private storage!');
      setSelectedFile(null);
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleViewSignedDocument = async (docId) => {
    try {
      const res = await api.get(`/documents/${docId}/download-url`);
      const signedUrl = res.data.signedUrl;
      window.open(signedUrl, '_blank');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate signed download URL.');
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this medical document?')) return;
    try {
      await api.delete(`/documents/${docId}`);
      setMessage('Document removed from records.');
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete document.');
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="dashboard-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={24} color="var(--primary-color)" /> Medical Documents & Records
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Upload lab reports, prescriptions, and medical files. Files are protected via private encrypted storage and accessible only via short-lived signed URLs.</p>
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

      {/* Upload Box */}
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '2px dashed',
          borderColor: dragOver ? 'var(--primary-color)' : 'var(--border-color)',
          borderRadius: 'var(--radius)',
          padding: '2rem',
          textAlign: 'center',
          marginBottom: '2rem',
          transition: 'border-color 0.2s ease',
        }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
        }}
      >
        <UploadCloud size={48} color="var(--primary-color)" style={{ margin: '0 auto 0.75rem' }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.3rem' }}>Upload Medical Record / Document</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Drag & drop your file here, or click to browse (PDF, JPG, PNG up to 10MB)
        </p>

        <input
          type="file"
          id="file-upload-input"
          accept=".pdf,.jpg,.jpeg,.png"
          style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        />

        {!selectedFile ? (
          <label htmlFor="file-upload-input" className="btn btn-secondary" style={{ cursor: 'pointer', display: 'inline-flex' }}>
            Choose Document File
          </label>
        ) : (
          <div style={{ maxWidth: '400px', margin: '0 auto' }}>
            <div style={{ backgroundColor: 'var(--bg-color)', padding: '0.75rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'left' }}>
              <File size={20} color="var(--primary-color)" />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <strong style={{ fontSize: '0.9rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {selectedFile.name}
                </strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatFileSize(selectedFile.size)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleUpload} disabled={uploading}>
                {uploading ? 'Uploading Securely...' : 'Upload Now'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedFile(null)} disabled={uploading}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Document List */}
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>Your Uploaded Documents</h2>

      {loading ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading documents...</p>
      ) : documents.length === 0 ? (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: '3rem 1.5rem', textAlign: 'center' }}>
          <FileText size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>No Documents Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>You haven't uploaded any medical files yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {documents.map((doc) => (
            <div key={doc.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius)',
                  padding: '1.25rem 1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius)', color: 'var(--primary-color)' }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{doc.fileName}</strong>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      <span>Size: {formatFileSize(doc.sizeBytes)}</span>
                      <span>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="badge" style={{ backgroundColor: '#e0f2fe', color: '#0369a1', textTransform: 'capitalize' }}>
                    <ShieldCheck size={12} style={{ display: 'inline', marginRight: '3px' }} /> {doc.status}
                  </span>

                  {/* AI Summarize Action Button */}
                  {doc.status === 'uploaded' && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ fontSize: '0.85rem' }}
                      onClick={() => handleRequestSummary(doc.id)}
                      disabled={summarizingId === doc.id}
                    >
                      <Bot size={14} /> {summarizingId === doc.id ? 'Generating AI Summary...' : 'Request AI Summary'}
                    </button>
                  )}

                  {doc.status === 'processing' && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--primary-color)', fontWeight: 600 }}>
                      Processing AI Summary...
                    </span>
                  )}

                  {doc.status === 'failed' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem', color: 'var(--warning-color)' }}
                      onClick={() => handleRequestSummary(doc.id)}
                      disabled={summarizingId === doc.id}
                    >
                      Retry AI Summary
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => handleViewSignedDocument(doc.id)}
                    title="Generate short-lived signed access URL"
                  >
                    <ExternalLink size={14} /> Secure View
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ color: 'var(--error-color)', padding: '0.5rem' }}
                    onClick={() => handleDelete(doc.id)}
                    title="Delete Document"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* AI Summary View Card */}
              {doc.summary && (
                <AISummaryCard summary={doc.summary} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
