import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/portfolioApi';
import { useAuth } from '../context/AuthContext';
import ImageUploader from './ImageUploader';
import Loader from './Loader';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  tech_stack: [],
  github_url: '',
  live_url: '',
  image_url: ''
};

const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState(EMPTY_PROJECT);
  const { session } = useAuth();

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getProjects();
      setProjects(Array.isArray(data) ? data : []);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTechStackChange = (e) => {
    const value = e.target.value.split(',').map((s) => s.trim());
    setFormData((prev) => ({ ...prev, tech_stack: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    if (editingProject) {
      await api.updateProject(editingProject.id, formData, session.access_token);
    } else {
      await api.createProject(formData, session.access_token);
    }
    setIsModalOpen(false);
    setEditingProject(null);
    setFormData(EMPTY_PROJECT);
    fetchProjects();
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      title: project.title || '',
      description: project.description || '',
      tech_stack: project.tech_stack || [],
      github_url: project.github_url || '',
      live_url: project.live_url || '',
      image_url: project.image_url || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      setIsLoading(true);
      await api.deleteProject(id, session.access_token);
      fetchProjects();
    }
  };

  return (
    <div className="admin-projects">
      <div className="action-bar" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h2>Manage Projects</h2>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingProject(null);
            setFormData(EMPTY_PROJECT);
            setIsModalOpen(true);
          }}
          disabled={isLoading}
        >
          <Plus size={18} /> Add Project
        </button>
      </div>

      <div className="projects-list">
        {isLoading ? (
          <Loader variant="admin-projects-grid" />
        ) : (
          <div className="admin-grid">
            {projects.map((project) => (
              <div key={project.id} className="glass-card project-admin-card" style={{ padding: '1.5rem' }}>
                {project.image_url && (
                  <img
                    src={project.image_url}
                    alt={project.title}
                    loading="lazy"
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1rem' }}
                  />
                )}
                <h3>{project.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.5rem 0' }}>
                  {project.description?.substring(0, 100)}...
                </p>
                <div className="card-actions" style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEdit(project)}>
                    <Edit2 size={15} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ color: '#ef4444' }}
                    onClick={() => handleDelete(project.id)}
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
            style={{ maxWidth: '600px', padding: '2rem' }}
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
            <h2>{editingProject ? 'Edit Project' : 'Add New Project'}</h2>
            <form onSubmit={handleSubmit} className="contact-form" style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" name="title" className="form-input" value={formData.title} onChange={handleInputChange} required />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Description</label>
                <textarea name="description" className="form-textarea" rows="4" value={formData.description} onChange={handleInputChange} required />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Tech Stack (comma separated)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.tech_stack.join(', ')}
                  onChange={handleTechStackChange}
                  placeholder="React, Node.js, MongoDB"
                />
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>GitHub URL</label>
                <input type="url" name="github_url" className="form-input" value={formData.github_url} onChange={handleInputChange} />
              </div>
              <div className="form-group" style={{ marginTop: '1rem', marginBottom: '1rem' }}>
                <label>Live Demo URL</label>
                <input type="url" name="live_url" className="form-input" value={formData.live_url} onChange={handleInputChange} />
              </div>
              <ImageUploader
                initialImage={formData.image_url}
                onUploadSuccess={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
              />
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {editingProject ? 'Update' : 'Create'}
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

export default AdminProjects;
