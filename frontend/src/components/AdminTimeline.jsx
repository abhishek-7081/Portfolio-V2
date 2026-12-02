import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Download,
  Edit2,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload as UploadIcon,
  X
} from 'lucide-react';
import { api } from '../api/portfolioApi';
import { useAuth } from '../context/AuthContext';
import ImageUploader from './ImageUploader';
import TimelineCard from './TimelineCard';
import {
  buildMilestonesFromPortfolio,
  getCategoryMeta,
  normalizeMilestone,
  sortMilestones,
  TIMELINE_CATEGORIES
} from '../lib/timelineData';

const EMPTY_FORM = {
  id: '',
  title: '',
  description: '',
  category: 'work',
  organization: '',
  start_date: '',
  end_date: '',
  year: '',
  location: '',
  image_url: '',
  highlighted: false,
  visible: true,
  display_order: 0
};

const AdminTimeline = () => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [errorNote, setErrorNote] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const { session } = useAuth();

  const showStatus = (msg) => {
    setErrorNote('');
    setStatusNote(msg);
    window.setTimeout(() => {
      setStatusNote((prev) => (prev === msg ? '' : prev));
    }, 4000);
  };

  const showError = (msg) => {
    setStatusNote('');
    setErrorNote(msg);
  };

  const fetchTimeline = useCallback(async () => {
    setLoading(true);
    setErrorNote('');
    try {
      const data = await api.getTimeline(false);
      setMilestones(Array.isArray(data) ? sortMilestones(data) : []);
    } catch (error) {
      console.error('Error fetching timeline:', error);
      showError(error.message || 'Failed to load timeline milestones from backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      ...EMPTY_FORM,
      display_order: milestones.length
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormData({ ...EMPTY_FORM, ...item });
    setIsModalOpen(true);
  };

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorNote('');
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        organization: formData.organization,
        start_date: formData.start_date,
        end_date: formData.end_date,
        year: formData.year,
        location: formData.location,
        image_url: formData.image_url,
        highlighted: Boolean(formData.highlighted),
        visible: Boolean(formData.visible),
        display_order: editingId ? formData.display_order : milestones.length
      };

      if (editingId) {
        const updated = await api.updateTimelineItem(editingId, payload, session?.access_token);
        setMilestones((prev) =>
          sortMilestones(prev.map((item) => (item.id === editingId ? updated : item)))
        );
        showStatus('Milestone updated in database.');
      } else {
        const created = await api.createTimelineItem(payload, session?.access_token);
        setMilestones((prev) => sortMilestones([...prev, created]));
        showStatus('Milestone added to database.');
      }

      setIsModalOpen(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
    } catch (error) {
      showError(error.message || 'Failed to save milestone.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this timeline milestone?')) return;
    setSaving(true);
    try {
      await api.deleteTimelineItem(id, session?.access_token);
      setMilestones((prev) => sortMilestones(prev.filter((item) => item.id !== id)));
      showStatus('Milestone deleted from database.');
    } catch (error) {
      showError(error.message || 'Failed to delete milestone.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisible = async (item) => {
    setSaving(true);
    try {
      const updated = await api.updateTimelineItem(
        item.id,
        { visible: !item.visible },
        session?.access_token
      );
      setMilestones((prev) =>
        sortMilestones(prev.map((m) => (m.id === item.id ? updated : m)))
      );
      showStatus(`Milestone ${updated.visible ? 'enabled' : 'hidden'} on public timeline.`);
    } catch (error) {
      showError(error.message || 'Failed to update visibility.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHighlight = async (item) => {
    setSaving(true);
    try {
      const updated = await api.updateTimelineItem(
        item.id,
        { highlighted: !item.highlighted },
        session?.access_token
      );
      setMilestones((prev) =>
        sortMilestones(prev.map((m) => (m.id === item.id ? updated : m)))
      );
      showStatus(
        updated.highlighted ? 'Milestone highlighted.' : 'Milestone highlight removed.'
      );
    } catch (error) {
      showError(error.message || 'Failed to update highlight status.');
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= milestones.length) return;

    const reordered = [...milestones];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const orderedIds = reordered.map((m) => m.id);

    // Optimistic update, then sync with backend
    setMilestones(reordered.map((m, idx) => ({ ...m, display_order: idx })));
    try {
      const savedList = await api.reorderTimelineItems(orderedIds, session?.access_token);
      setMilestones(sortMilestones(savedList));
      showStatus('Timeline order saved.');
    } catch (error) {
      showError(error.message || 'Failed to save new order.');
      fetchTimeline();
    }
  };

  const handleSyncPortfolio = async () => {
    setSyncing(true);
    setErrorNote('');
    try {
      const [projects, certificates] = await Promise.all([
        api.getProjects().catch(() => []),
        api.getCertificates().catch(() => [])
      ]);
      const derived = buildMilestonesFromPortfolio({ projects, certificates });
      const existingKeys = new Set(
        milestones.map((m) => (m.source_id ? `${m.source}:${m.source_id}` : m.id))
      );
      const freshItems = derived.filter((d) => {
        const key = d.source_id ? `${d.source}:${d.source_id}` : d.id;
        return !existingKeys.has(key);
      });

      if (freshItems.length === 0) {
        showStatus('All existing backend projects & certificates are already on the timeline.');
      } else {
        const created = await api.bulkCreateTimelineItems(freshItems, session?.access_token);
        setMilestones((prev) => sortMilestones([...prev, ...created]));
        showStatus(`Imported ${created.length} item(s) from Projects & Certificates into database.`);
      }
    } catch (error) {
      showError(error.message || 'Could not sync from backend API.');
    } finally {
      setSyncing(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(milestones, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'timeline-milestones.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result || '[]');
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error('JSON must be a non-empty array of milestones.');
        }
        setSaving(true);
        const created = await api.bulkCreateTimelineItems(parsed, session?.access_token);
        setMilestones((prev) => sortMilestones([...prev, ...created]));
        showStatus(`Imported ${created.length} milestone(s) into database.`);
      } catch (error) {
        showError(error.message || 'Invalid JSON file.');
      } finally {
        setSaving(false);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const previewMilestone = useMemo(
    () => normalizeMilestone({ ...formData, title: formData.title || 'Milestone Preview Title' }),
    [formData]
  );

  const visibleMilestones = useMemo(
    () => milestones.filter((item) => item.visible),
    [milestones]
  );

  return (
    <div className="admin-timeline">
      {statusNote && (
        <div className="timeline-status-banner" role="status">
          {statusNote}
        </div>
      )}

      {errorNote && (
        <div className="timeline-error-banner" role="alert">
          <AlertCircle size={17} />
          <span>{errorNote}</span>
        </div>
      )}

      {/* Action Bar */}
      <div className="admin-timeline-toolbar">
        <div>
          <h2>Manage Timeline</h2>
          <p className="toolbar-sub">
            {milestones.length} total &middot; {visibleMilestones.length} visible on <code>/timeline</code>
          </p>
        </div>

        <div className="toolbar-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleSyncPortfolio}
            disabled={syncing || loading || saving}
          >
            <RefreshCw size={15} className={syncing ? 'spin-icon' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync Projects & Certs'}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setIsPreviewOpen(true)}
            disabled={loading}
          >
            <Eye size={15} />
            <span>Preview Timeline</span>
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleExportJson}
            disabled={milestones.length === 0}
          >
            <Download size={15} />
            <span>Export</span>
          </button>

          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <UploadIcon size={15} />
            <span>Import</span>
            <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImportJson} />
          </label>

          <button type="button" className="btn btn-primary" onClick={openCreateModal} disabled={saving}>
            <Plus size={17} />
            <span>Add Milestone</span>
          </button>
        </div>
      </div>

      {/* Milestones List */}
      {loading ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading timeline entries...
        </div>
      ) : milestones.length === 0 ? (
        <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>No Timeline Milestones Yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Add a custom milestone or click &ldquo;Sync Projects &amp; Certs&rdquo; to import from your existing Projects and Certificates.
          </p>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={17} /> Add First Milestone
          </button>
        </div>
      ) : (
        <div className="admin-timeline-list">
          {milestones.map((item, index) => {
            const catMeta = getCategoryMeta(item.category);
            const dateText = [item.start_date, item.end_date].filter(Boolean).join(' — ');

            return (
              <div
                key={item.id}
                className={`glass-card admin-timeline-row ${!item.visible ? 'is-disabled' : ''}`}
              >
                <div className="row-order-controls">
                  <span className="order-index mono-label">#{index + 1}</span>
                  <div className="order-arrows">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleMove(index, -1)}
                      disabled={index === 0 || saving}
                      aria-label="Move milestone up"
                      title="Move Up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleMove(index, 1)}
                      disabled={index === milestones.length - 1 || saving}
                      aria-label="Move milestone down"
                      title="Move Down"
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                </div>

                {item.image_url && (
                  <img src={item.image_url} alt={item.title} className="row-thumb" loading="lazy" />
                )}

                <div className="row-body">
                  <div className="row-badges">
                    <span
                      className="timeline-cat-pill"
                      style={{
                        color: catMeta.color,
                        background: `${catMeta.color}1a`,
                        borderColor: `${catMeta.color}40`
                      }}
                    >
                      {catMeta.label}
                    </span>
                    <span className="mono-label year-chip">{item.year}</span>
                    {item.highlighted && (
                      <span className="timeline-highlight-pill">
                        <Sparkles size={12} /> Highlighted
                      </span>
                    )}
                    {!item.visible && <span className="hidden-chip">Hidden</span>}
                  </div>

                  <h3>{item.title}</h3>
                  <p className="row-sub">
                    {[item.organization, dateText, item.location].filter(Boolean).join(' · ') || 'No metadata'}
                  </p>
                  {item.description && (
                    <p className="row-desc">
                      {item.description.length > 150
                        ? `${item.description.slice(0, 150)}...`
                        : item.description}
                    </p>
                  )}
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className={`btn btn-outline btn-sm ${item.highlighted ? 'is-active-toggle' : ''}`}
                    onClick={() => handleToggleHighlight(item)}
                    disabled={saving}
                    title={item.highlighted ? 'Remove highlight' : 'Highlight milestone'}
                  >
                    <Sparkles size={15} />
                    <span>{item.highlighted ? 'Featured' : 'Highlight'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleToggleVisible(item)}
                    disabled={saving}
                    title={item.visible ? 'Hide from /timeline' : 'Show on /timeline'}
                  >
                    {item.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                    <span>{item.visible ? 'Visible' : 'Hidden'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => openEditModal(item)}
                    disabled={saving}
                  >
                    <Edit2 size={15} />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm danger-btn"
                    onClick={() => handleDelete(item.id)}
                    disabled={saving}
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Milestone Modal with Live Card Preview */}
      {isModalOpen && (
        <div className="project-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div
            className="project-modal-content glass-card admin-tl-modal"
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

            <div className="admin-tl-modal-grid">
              <form onSubmit={handleSubmit} className="admin-tl-form">
                <h2>{editingId ? 'Edit Timeline Milestone' : 'Add Timeline Milestone'}</h2>

                <div className="form-row">
                  <div className="form-group">
                    <label>Title *</label>
                    <input
                      type="text"
                      name="title"
                      className="form-input"
                      value={formData.title}
                      onChange={handleFieldChange}
                      placeholder="e.g., B.Tech in Computer Science"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      className="form-input"
                      value={formData.category}
                      onChange={handleFieldChange}
                    >
                      {TIMELINE_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Organization / Institution</label>
                    <input
                      type="text"
                      name="organization"
                      className="form-input"
                      value={formData.organization}
                      onChange={handleFieldChange}
                      placeholder="Company, University, or Platform"
                    />
                  </div>

                  <div className="form-group">
                    <label>Location (optional)</label>
                    <input
                      type="text"
                      name="location"
                      className="form-input"
                      value={formData.location}
                      onChange={handleFieldChange}
                      placeholder="e.g., Remote / Noida, India"
                    />
                  </div>
                </div>

                <div className="form-row-three">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="text"
                      name="start_date"
                      className="form-input"
                      value={formData.start_date}
                      onChange={handleFieldChange}
                      placeholder="e.g., Jun 2024"
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date (optional)</label>
                    <input
                      type="text"
                      name="end_date"
                      className="form-input"
                      value={formData.end_date}
                      onChange={handleFieldChange}
                      placeholder="e.g., Present"
                    />
                  </div>
                  <div className="form-group">
                    <label>Year Badge</label>
                    <input
                      type="text"
                      name="year"
                      className="form-input"
                      value={formData.year}
                      onChange={handleFieldChange}
                      placeholder="Auto from date"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    className="form-textarea"
                    rows="4"
                    value={formData.description}
                    onChange={handleFieldChange}
                    placeholder="Key responsibilities, achievements, or outcomes..."
                  />
                </div>

                <ImageUploader
                  initialImage={formData.image_url}
                  onUploadSuccess={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
                />

                <div className="form-toggles">
                  <label className="checkbox-pill">
                    <input
                      type="checkbox"
                      name="highlighted"
                      checked={formData.highlighted}
                      onChange={handleFieldChange}
                    />
                    <span>Highlight as Key Milestone</span>
                  </label>
                  <label className="checkbox-pill">
                    <input
                      type="checkbox"
                      name="visible"
                      checked={formData.visible}
                      onChange={handleFieldChange}
                    />
                    <span>Visible on Public Timeline</span>
                  </label>
                </div>

                <div className="modal-links" style={{ marginTop: '1.25rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                    {saving ? 'Saving...' : editingId ? 'Save Milestone' : 'Add Milestone'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>

              <div className="admin-tl-preview-pane">
                <span className="preview-label mono-label">Live Card Preview</span>
                <TimelineCard milestone={previewMilestone} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Timeline Preview Modal */}
      {isPreviewOpen && (
        <div className="project-modal-overlay" onClick={() => setIsPreviewOpen(false)}>
          <div
            className="project-modal-content glass-card"
            style={{ padding: '2rem', maxWidth: '820px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setIsPreviewOpen(false)}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
            <h2 style={{ marginBottom: '0.4rem' }}>Public Timeline Preview</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Showing {visibleMilestones.length} visible milestone(s) in current display order.
            </p>
            {visibleMilestones.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', padding: '2rem 0', textAlign: 'center' }}>
                No visible milestones. Enable at least one milestone to display it on /timeline.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {visibleMilestones.map((item) => (
                  <TimelineCard key={item.id} milestone={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .timeline-status-banner {
          padding: 0.85rem 1.15rem;
          border-radius: 12px;
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
          color: var(--primary);
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 1.25rem;
        }

        .timeline-error-banner {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.85rem 1.15rem;
          border-radius: 12px;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #ef4444;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 1.25rem;
        }

        .admin-timeline-toolbar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.75rem;
        }

        .toolbar-sub {
          color: var(--text-muted);
          font-size: 0.9rem;
          margin-top: 0.2rem;
        }

        .toolbar-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
          align-items: center;
        }

        .admin-timeline-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .admin-timeline-row {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.25rem !important;
        }

        .admin-timeline-row.is-disabled {
          opacity: 0.65;
        }

        .row-order-controls {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.45rem;
          flex-shrink: 0;
        }

        .order-index {
          font-size: 0.78rem;
          color: var(--primary);
          font-weight: 700;
        }

        .order-arrows {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .icon-btn {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }

        .icon-btn:hover:not(:disabled) {
          border-color: var(--primary);
          color: var(--primary);
        }

        .icon-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .row-thumb {
          width: 78px;
          height: 78px;
          border-radius: 14px;
          object-fit: cover;
          border: 1px solid var(--glass-border);
          flex-shrink: 0;
        }

        .row-body {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .row-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
          align-items: center;
        }

        .year-chip,
        .hidden-chip {
          font-size: 0.75rem;
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
        }

        .hidden-chip {
          color: #f59e0b;
          border-color: rgba(245, 158, 11, 0.35);
        }

        .row-sub {
          color: var(--text-muted);
          font-size: 0.86rem;
        }

        .row-desc {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .row-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-content: flex-end;
          flex-shrink: 0;
        }

        .is-active-toggle {
          border-color: var(--primary);
          color: var(--primary);
          background: var(--tag-bg);
        }

        .danger-btn {
          color: #ef4444;
        }

        .danger-btn:hover {
          border-color: #ef4444;
          color: #ef4444;
        }

        .admin-tl-modal {
          max-width: 1080px;
          padding: 2rem !important;
        }

        .admin-tl-modal-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.9fr;
          gap: 2rem;
          align-items: start;
        }

        .admin-tl-form h2 {
          margin-bottom: 1.25rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-row-three {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-bottom: 0.4rem;
        }

        .form-toggles {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin-top: 0.5rem;
        }

        .checkbox-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.55rem 0.95rem;
          border-radius: 12px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          cursor: pointer;
          font-size: 0.88rem;
          color: var(--text-main);
        }

        .admin-tl-preview-pane {
          position: sticky;
          top: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          padding: 1.25rem;
          border-radius: 18px;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
        }

        .preview-label {
          font-size: 0.76rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--primary);
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .spin-icon {
          animation: spin 1s linear infinite;
        }

        @media (max-width: 960px) {
          .admin-tl-modal-grid {
            grid-template-columns: 1fr;
          }

          .admin-timeline-row {
            flex-direction: column;
            align-items: stretch;
          }

          .row-order-controls {
            flex-direction: row;
            justify-content: space-between;
          }

          .order-arrows {
            flex-direction: row;
          }

          .row-actions {
            justify-content: flex-start;
          }
        }

        @media (max-width: 640px) {
          .form-row,
          .form-row-three {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminTimeline;
