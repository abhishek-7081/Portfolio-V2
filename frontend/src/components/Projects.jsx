import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ExternalLink, Github, X } from 'lucide-react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import { SplitHeadline, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { EASE_PREMIUM } from '../lib/motionConfig';
import '../styles/global.css';

const Projects = ({ projects }) => {
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!selectedProject) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject]);

  const openModal = (e, project) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedProject(project);
  };

  const closeModal = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedProject(null);
  };

  return (
    <section id="projects" className="projects-section">
      <div className="container">
        <div className="section-header-group">
          <span className="section-eyebrow">03 / Work</span>
          <SplitHeadline text="Featured Projects" as="h2" className="section-title" />
        </div>

        <StaggerGrid className="projects-grid">
          {projects?.map((project) => (
            <StaggerItem
              key={project.id}
              className="project-card glass-card"
              onClick={(e) => openModal(e, project)}
            >
              <div className="project-image-wrapper">
                <img
                  src={project.image_url || 'https://via.placeholder.com/400x250'}
                  alt={project.title}
                  className="project-image"
                  loading="lazy"
                />
                <div className="project-image-overlay">
                  <span className="project-view-pill">
                    <span>Explore Project</span>
                    <ArrowUpRight size={15} />
                  </span>
                </div>
              </div>

              <div className="project-content">
                <h3 className="project-title">{project.title}</h3>
                <p className="project-description">
                  {project.description?.length > 120
                    ? `${project.description.substring(0, 120)}...`
                    : project.description}
                </p>
                <div className="tech-stack-tags">
                  {project.tech_stack?.slice(0, 3).map((tech, i) => (
                    <span key={i} className="tech-tag">{tech}</span>
                  ))}
                  {project.tech_stack?.length > 3 && (
                    <span className="tech-tag">+{project.tech_stack.length - 3}</span>
                  )}
                </div>
              </div>
            </StaggerItem>
          ))}
          {(!projects || projects.length === 0) && (
            <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)' }}>
              No projects found. Add them from the admin panel!
            </p>
          )}
        </StaggerGrid>
      </div>

      {/* Project Detail Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedProject && (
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
                      src={selectedProject.image_url || 'https://via.placeholder.com/1200x800'}
                      alt={selectedProject.title}
                      className="modal-full-img"
                    />
                  </div>

                  <div className="modal-info-side">
                    <h2 className="modal-title">{selectedProject.title}</h2>

                    <div className="modal-detail-item">
                      <span className="label">Technologies Used</span>
                      <div className="modal-tech-stack" style={{ marginTop: '0.5rem' }}>
                        {selectedProject.tech_stack?.map((tech, i) => (
                          <span key={i} className="tech-tag">{tech}</span>
                        ))}
                      </div>
                    </div>

                    <div className="modal-detail-item">
                      <span className="label">Project Overview</span>
                      <p className="modal-description" style={{ marginTop: '0.5rem' }}>
                        {selectedProject.description}
                      </p>
                    </div>

                    <div className="modal-links">
                      {selectedProject.github_url && (
                        <a
                          href={selectedProject.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          <Github size={16} />
                          <span>Source Code</span>
                        </a>
                      )}
                      {selectedProject.live_url && (
                        <a
                          href={selectedProject.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline"
                        >
                          <ExternalLink size={16} />
                          <span>Live Demo</span>
                        </a>
                      )}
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
        .project-image-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          padding: 1rem;
          background: linear-gradient(180deg, transparent 40%, rgba(2, 6, 23, 0.56) 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .project-card:hover .project-image-overlay {
          opacity: 1;
        }

        .project-view-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.42rem 0.85rem;
          border-radius: 999px;
          background: rgba(15, 23, 42, 0.78);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 600;
          backdrop-filter: blur(8px);
        }

        .modal-detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 0.5rem;
        }

        .modal-detail-item .label {
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--primary);
          font-weight: 700;
        }
      `}</style>
    </section>
  );
};

export default Projects;
