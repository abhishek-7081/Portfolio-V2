import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, ExternalLink, X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { SplitHeadline, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { EASE_PREMIUM } from '../lib/motionConfig';
import '../styles/global.css';

const Certificates = ({ certificates }) => {
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    if (!selectedCert) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCert]);

  const openModal = (e, cert) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedCert(cert);
  };

  const closeModal = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedCert(null);
  };

  return (
    <section id="certificates" className="certificates-section">
      <div className="container">
        <div className="section-header-group">
          <span className="section-eyebrow">04 / Credentials</span>
          <SplitHeadline text="Certifications & Achievements" as="h2" className="section-title" />
        </div>

        <StaggerGrid className="certificates-grid">
          {certificates?.map((cert) => (
            <StaggerItem
              key={cert.id}
              className="certificate-card glass-card"
              onClick={(e) => openModal(e, cert)}
            >
              <div className="certificate-image-wrapper">
                <img
                  src={cert.image_url || 'https://via.placeholder.com/400x300'}
                  alt={cert.title}
                  className="certificate-image"
                  loading="lazy"
                />
                <div className="certificate-overlay">
                  <ZoomIn size={28} color="#fff" />
                  <span>View Full Certificate</span>
                </div>
              </div>
              <div className="certificate-content">
                <h3 className="certificate-title">{cert.title}</h3>
                <p className="certificate-org">{cert.organization}</p>
                {cert.date && <span className="certificate-date">{cert.date}</span>}
              </div>
            </StaggerItem>
          ))}
          {(!certificates || certificates.length === 0) && (
            <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)' }}>
              No certificates found. Add them from the admin panel!
            </p>
          )}
        </StaggerGrid>
      </div>

      {/* Certificate Detail Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedCert && (
            <Motion.div
              className="project-modal-overlay"
              onClick={closeModal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Motion.div
                className="project-modal-content glass-card"
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              >
                <button className="modal-close-btn" onClick={closeModal} aria-label="Close modal">
                  <X size={20} />
                </button>

                <div className="modal-layout">
                  <div className="modal-image-side">
                    <img
                      src={selectedCert.image_url || 'https://via.placeholder.com/1200x800'}
                      alt={selectedCert.title}
                      className="modal-full-img"
                    />
                  </div>

                  <div className="modal-info-side">
                    <div className="modal-badge-custom">
                      <Award size={18} />
                      <span>Certificate</span>
                    </div>
                    <h2 className="modal-title">{selectedCert.title}</h2>

                    <div className="modal-description-container">
                      <div className="cert-detail-item">
                        <span className="label">Issuing Organization</span>
                        <span className="value">{selectedCert.organization || '—'}</span>
                      </div>
                      <div className="cert-detail-item">
                        <span className="label">Date Earned</span>
                        <span className="value">{selectedCert.date || '—'}</span>
                      </div>
                    </div>

                    <div className="modal-links">
                      {selectedCert.verification_url && (
                        <a
                          href={selectedCert.verification_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          <ExternalLink size={17} />
                          <span>Verify Credential</span>
                        </a>
                      )}
                      <button type="button" onClick={closeModal} className="btn btn-outline">
                        Back to Portfolio
                      </button>
                    </div>
                  </div>
                </div>
              </Motion.div>
            </Motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <style>{`
        .certificate-overlay {
          position: absolute;
          inset: 0;
          background: rgba(var(--primary-rgb), 0.72);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .certificate-card:hover .certificate-overlay {
          opacity: 1;
        }

        .certificate-overlay span {
          color: #ffffff;
          font-weight: 600;
          letter-spacing: 0.04em;
          font-size: 0.88rem;
        }

        .modal-badge-custom {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          align-self: flex-start;
          padding: 0.5rem 1rem;
          background: var(--tag-bg);
          color: var(--primary);
          border-radius: 999px;
          font-size: 0.82rem;
          font-weight: 700;
          border: 1px solid var(--tag-border);
        }

        .cert-detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 1.5rem;
        }

        .cert-detail-item .label {
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--primary);
          font-weight: 700;
        }

        .cert-detail-item .value {
          font-size: 1.28rem;
          font-weight: 600;
          color: var(--text-main);
        }
      `}</style>
    </section>
  );
};

export default Certificates;
