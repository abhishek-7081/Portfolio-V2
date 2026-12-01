import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/portfolioApi';
import { useAuth } from '../context/AuthContext';
import ImageUploader from './ImageUploader';
import Loader from './Loader';

const EMPTY_CERT = {
  title: '',
  organization: '',
  date: '',
  image_url: ''
};

const AdminCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [formData, setFormData] = useState(EMPTY_CERT);
  const { session } = useAuth();

  const fetchCertificates = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getCertificates();
      setCertificates(Array.isArray(data) ? data : []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    if (editingCert) {
      await api.updateCertificate(editingCert.id, formData, session.access_token);
    } else {
      await api.createCertificate(formData, session.access_token);
    }
    setIsModalOpen(false);
    setEditingCert(null);
    setFormData(EMPTY_CERT);
    fetchCertificates();
  };

  const handleEdit = (cert) => {
    setEditingCert(cert);
    setFormData({
      title: cert.title || '',
      organization: cert.organization || '',
      date: cert.date || '',
      image_url: cert.image_url || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this certificate?')) {
      setIsLoading(true);
      await api.deleteCertificate(id, session.access_token);
      fetchCertificates();
    }
  };

  return (
    <div className="admin-certificates">
      <div className="action-bar" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Manage Certificates</h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingCert(null);
            setFormData(EMPTY_CERT);
            setIsModalOpen(true);
          }}
          disabled={isLoading}
        >
          <Plus size={18} /> Add Certificate
        </button>
      </div>

      <div className="certificates-list">
        {isLoading ? (
          <Loader variant="admin-certificates-grid" />
        ) : (
          <div className="admin-grid">
            {certificates.map((cert) => (
              <div key={cert.id} className="glass-card certificate-admin-card" style={{ padding: '1.5rem' }}>
                {cert.image_url && (
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    loading="lazy"
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1rem' }}
                  />
                )}
                <h3>{cert.title}</h3>
                <p style={{ color: 'var(--primary)', fontWeight: '600', marginTop: '0.25rem' }}>{cert.organization}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{cert.date}</p>
                <div className="card-actions" style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(cert)}>
                    <Edit2 size={15} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ color: '#ef4444' }}
                    onClick={() => handleDelete(cert.id)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="project-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div
            className="project-modal-content glass-card"
            style={{ maxWidth: '520px', padding: '2rem' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setIsModalOpen(false)}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
            <h2>{editingCert ? 'Edit Certificate' : 'Add New Certificate'}</h2>
            <form onSubmit={handleSubmit} className="contact-form" style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" name="title" className="form-input" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Organization</label>
                <input type="text" name="organization" className="form-input" value={formData.organization} onChange={handleInputChange} required />
              </div>
              <div className="form-group" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                <label>Date</label>
                <input type="text" name="date" className="form-input" value={formData.date} onChange={handleInputChange} placeholder="Aug 2023" />
              </div>
              <ImageUploader
                initialImage={formData.image_url}
                onUploadSuccess={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
              />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingCert ? 'Update' : 'Create'}
                </button>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCertificates;
