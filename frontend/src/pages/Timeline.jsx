import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Compass,
  MapPin,
  RotateCcw,
  Sparkles,
  X
} from 'lucide-react';
import { AnimatePresence, motion as Motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import TimelineCard, { CategoryIconBadge } from '../components/TimelineCard';
import {
  AmbientBackdrop,
  PageTransition,
  ScrollProgressBar,
  SplitHeadline
} from '../components/MotionPrimitives';
import { EASE_PREMIUM } from '../lib/motionConfig';
import { api } from '../api/portfolioApi';
import {
  buildMilestonesFromPortfolio,
  getCategoryMeta,
  loadStoredTimeline,
  TIMELINE_CATEGORIES
} from '../lib/timelineData';
import '../styles/global.css';

const buildSmoothCurvedPath = (points, width) => {
  if (!points.length) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${Math.max(0, p.y - 70)} C ${p.x + 28} ${Math.max(0, p.y - 35)}, ${p.x - 28} ${p.y - 20}, ${p.x} ${p.y} C ${p.x + 24} ${p.y + 35}, ${p.x - 18} ${p.y + 60}, ${p.x} ${p.y + 85}`;
  }

  const first = points[0];
  const centerX = width / 2;
  let d = `M ${centerX} ${Math.max(0, first.y - 68)} C ${centerX} ${Math.max(0, first.y - 34)}, ${first.x} ${Math.max(0, first.y - 28)}, ${first.x} ${first.y}`;

  for (let i = 0; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const dy = next.y - curr.y;
    const ctrl1Y = curr.y + dy * 0.48;
    const ctrl2Y = next.y - dy * 0.48;
    d += ` C ${curr.x} ${ctrl1Y}, ${next.x} ${ctrl2Y}, ${next.x} ${next.y}`;
  }

  const last = points[points.length - 1];
  d += ` C ${last.x} ${last.y + 32}, ${centerX} ${last.y + 44}, ${centerX} ${last.y + 72}`;

  return d;
};

const Timeline = () => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [svgData, setSvgData] = useState({ width: 0, height: 0, path: '' });

  const stageRef = useRef(null);
  const nodeRefs = useRef([]);
  const shouldReduceMotion = useReducedMotion();

  const loadTimelineData = useCallback(async () => {
    setLoading(true);
    try {
      const stored = loadStoredTimeline();
      if (stored.initialized) {
        setMilestones(stored.items);
        return;
      }

      // Not customized in Admin yet: derive authentic milestones from real backend projects & certificates
      const [projects, certificates] = await Promise.all([
        api.getProjects().catch(() => []),
        api.getCertificates().catch(() => [])
      ]);
      const derived = buildMilestonesFromPortfolio({ projects, certificates });
      setMilestones(derived);
    } catch (error) {
      console.error('Error loading timeline:', error);
      setMilestones([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTimelineData();
    const handleSync = () => {
      const stored = loadStoredTimeline();
      if (stored.initialized) {
        setMilestones(stored.items);
      }
    };
    window.addEventListener('portfolio-timeline-updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('portfolio-timeline-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [loadTimelineData]);

  const visibleMilestones = useMemo(
    () => milestones.filter((item) => item.visible),
    [milestones]
  );

  const filteredMilestones = useMemo(() => {
    if (activeCategory === 'all') return visibleMilestones;
    return visibleMilestones.filter((item) => item.category === activeCategory);
  }, [visibleMilestones, activeCategory]);

  const availableCategories = useMemo(() => {
    const counts = visibleMilestones.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});
    return TIMELINE_CATEGORIES.filter((cat) => counts[cat.id] > 0).map((cat) => ({
      ...cat,
      count: counts[cat.id]
    }));
  }, [visibleMilestones]);

  const highlightedCount = useMemo(
    () => visibleMilestones.filter((m) => m.highlighted).length,
    [visibleMilestones]
  );

  const measureCurve = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl || filteredMilestones.length === 0) {
      setSvgData({ width: 0, height: 0, path: '' });
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const points = filteredMilestones
      .map((_, idx) => {
        const dotEl = nodeRefs.current[idx];
        if (!dotEl) return null;
        const rect = dotEl.getBoundingClientRect();
        return {
          x: rect.left - stageRect.left + rect.width / 2,
          y: rect.top - stageRect.top + rect.height / 2
        };
      })
      .filter(Boolean);

    if (points.length === 0) {
      setSvgData({ width: 0, height: 0, path: '' });
      return;
    }

    const width = stageRect.width;
    const height = stageRect.height;
    const path = buildSmoothCurvedPath(points, width);
    setSvgData({ width, height, path });
  }, [filteredMilestones]);

  useLayoutEffect(() => {
    measureCurve();
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(() => {
      measureCurve();
    });
    observer.observe(stageEl);
    window.addEventListener('resize', measureCurve);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureCurve);
    };
  }, [measureCurve]);

  useEffect(() => {
    if (!selectedMilestone) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedMilestone(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedMilestone]);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start 72%', 'end 65%']
  });

  const smoothPathLength = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001
  });

  if (loading) {
    return <Loader variant="timeline" />;
  }

  return (
    <PageTransition className="timeline-page">
      <ScrollProgressBar />
      <AmbientBackdrop />
      <Navbar />

      <main className="timeline-main">
        <div className="container">
          {/* Header */}
          <header className="timeline-hero">
            <Motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_PREMIUM }}
            >
              <Link to="/" className="timeline-back-link">
                <ArrowLeft size={16} />
                <span>Back to Portfolio</span>
              </Link>
            </Motion.div>

            <div className="section-header-group" style={{ marginBottom: '2.25rem' }}>
              <span className="section-eyebrow">
                <Compass size={13} />
                <span>Career &amp; Milestones</span>
              </span>
              <SplitHeadline text="My Journey Timeline" as="h1" className="section-title timeline-page-title" />
              <p className="section-lead">
                A chronological path through education, engineering projects, experience, and notable milestones.
              </p>
            </div>

            {visibleMilestones.length > 0 && (
              <Motion.div
                className="timeline-stats-bar"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE_PREMIUM }}
              >
                <div className="timeline-stat-pill glass-card">
                  <strong className="gradient-text">{visibleMilestones.length}</strong>
                  <span>Visible Milestones</span>
                </div>
                <div className="timeline-stat-pill glass-card">
                  <strong className="gradient-text">{highlightedCount}</strong>
                  <span>Key Highlights</span>
                </div>
                <div className="timeline-stat-pill glass-card">
                  <strong className="gradient-text">{availableCategories.length}</strong>
                  <span>Categories</span>
                </div>
              </Motion.div>
            )}

            {/* Category Filter Pills */}
            {availableCategories.length > 0 && (
              <div className="timeline-filters" role="tablist" aria-label="Filter timeline by category">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'all'}
                  className={`timeline-filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  All ({visibleMilestones.length})
                </button>
                {availableCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`timeline-filter-btn ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* Curved Timeline Stage or Empty State */}
          {filteredMilestones.length === 0 ? (
            <Motion.div
              className="timeline-empty glass-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_PREMIUM }}
            >
              <div className="timeline-empty-icon">
                <Compass size={34} />
              </div>
              <h2>
                {visibleMilestones.length === 0
                  ? 'No Timeline Milestones Yet'
                  : 'No Milestones in This Category'}
              </h2>
              <p>
                {visibleMilestones.length === 0
                  ? 'Milestones added or enabled in the Admin Dashboard will appear along this interactive curved path.'
                  : 'Try switching back to All categories to view your complete journey.'}
              </p>
              <div className="timeline-empty-actions">
                {activeCategory !== 'all' && visibleMilestones.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveCategory('all')}
                  >
                    <RotateCcw size={16} />
                    <span>Show All Milestones</span>
                  </button>
                )}
                <Link to="/" className="btn btn-outline">
                  <ArrowLeft size={16} />
                  <span>Return Home</span>
                </Link>
              </div>
            </Motion.div>
          ) : (
            <div ref={stageRef} className="timeline-stage">
              {/* Desktop Flowing Curved SVG Path */}
              {svgData.path && (
                <svg
                  className="timeline-curve-svg"
                  width={svgData.width}
                  height={svgData.height}
                  viewBox={`0 0 ${svgData.width} ${svgData.height}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="timelineRibbonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="var(--primary)" />
                      <stop offset="50%" stopColor="var(--secondary)" />
                      <stop offset="100%" stopColor="var(--primary)" />
                    </linearGradient>
                    <filter id="timelineGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Base track */}
                  <path
                    d={svgData.path}
                    fill="none"
                    stroke="var(--glass-border)"
                    strokeWidth="3"
                    strokeDasharray="7 8"
                    strokeLinecap="round"
                  />

                  {/* Scroll-animated glowing gradient curve */}
                  <Motion.path
                    d={svgData.path}
                    fill="none"
                    stroke="url(#timelineRibbonGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    filter="url(#timelineGlow)"
                    style={{ pathLength: shouldReduceMotion ? 1 : smoothPathLength }}
                  />
                </svg>
              )}

              {/* Mobile Vertical Rail */}
              <div className="timeline-mobile-rail" aria-hidden="true">
                <Motion.div
                  className="timeline-mobile-rail-fill"
                  style={{ scaleY: shouldReduceMotion ? 1 : smoothPathLength }}
                />
              </div>

              <div className="timeline-rows">
                {filteredMilestones.map((milestone, index) => {
                  const isEven = index % 2 === 0;
                  const meta = getCategoryMeta(milestone.category);

                  return (
                    <Motion.div
                      key={milestone.id}
                      className={`timeline-row ${isEven ? 'is-left' : 'is-right'}`}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: 0.04, ease: EASE_PREMIUM }}
                    >
                      {/* Left Column */}
                      <div className="timeline-slot timeline-slot--left">
                        {isEven ? (
                          <TimelineCard milestone={milestone} onSelect={setSelectedMilestone} />
                        ) : (
                          <div className="timeline-year-callout timeline-year-callout--right">
                            <span className="timeline-year-badge">{milestone.year}</span>
                            {milestone.start_date && (
                              <span className="timeline-date-sub">
                                {[milestone.start_date, milestone.end_date].filter(Boolean).join(' — ')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Center Node */}
                      <div className="timeline-center-col">
                        <div
                          ref={(el) => {
                            nodeRefs.current[index] = el;
                          }}
                          className={`timeline-node-dot ${isEven ? 'shift-left' : 'shift-right'} ${
                            milestone.highlighted ? 'is-highlighted' : ''
                          }`}
                          style={{ '--node-color': meta.color }}
                        >
                          <CategoryIconBadge category={milestone.category} size={17} />
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="timeline-slot timeline-slot--right">
                        {!isEven ? (
                          <TimelineCard milestone={milestone} onSelect={setSelectedMilestone} />
                        ) : (
                          <div className="timeline-year-callout timeline-year-callout--left">
                            <span className="timeline-year-badge">{milestone.year}</span>
                            {milestone.start_date && (
                              <span className="timeline-date-sub">
                                {[milestone.start_date, milestone.end_date].filter(Boolean).join(' — ')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </Motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Milestone Detail Modal */}
      {createPortal(
        <AnimatePresence>
          {selectedMilestone && (
            <Motion.div
              className="project-modal-overlay"
              onClick={() => setSelectedMilestone(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <Motion.div
                className="project-modal-content glass-card timeline-detail-modal"
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.28, ease: EASE_PREMIUM }}
              >
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setSelectedMilestone(null)}
                  aria-label="Close milestone details"
                >
                  <X size={20} />
                </button>

                <div className={selectedMilestone.image_url ? 'modal-layout' : 'timeline-modal-single'}>
                  {selectedMilestone.image_url && (
                    <div className="modal-image-side">
                      <img
                        src={selectedMilestone.image_url}
                        alt={selectedMilestone.title}
                        className="modal-full-img"
                      />
                    </div>
                  )}

                  <div className="modal-info-side">
                    <div className="timeline-card-top">
                      <span
                        className="timeline-cat-pill"
                        style={{
                          color: getCategoryMeta(selectedMilestone.category).color,
                          background: `${getCategoryMeta(selectedMilestone.category).color}1a`,
                          borderColor: `${getCategoryMeta(selectedMilestone.category).color}40`
                        }}
                      >
                        {getCategoryMeta(selectedMilestone.category).label}
                      </span>
                      {selectedMilestone.highlighted && (
                        <span className="timeline-highlight-pill">
                          <Sparkles size={13} />
                          <span>Key Milestone</span>
                        </span>
                      )}
                    </div>

                    <h2 className="modal-title">{selectedMilestone.title}</h2>

                    <div className="timeline-card-meta">
                      {selectedMilestone.organization && (
                        <span className="timeline-meta-org">{selectedMilestone.organization}</span>
                      )}
                      {(selectedMilestone.start_date || selectedMilestone.end_date) && (
                        <span className="timeline-meta-item">
                          <Calendar size={14} />
                          <span>
                            {[selectedMilestone.start_date, selectedMilestone.end_date]
                              .filter(Boolean)
                              .join(' — ')}
                          </span>
                        </span>
                      )}
                      {selectedMilestone.location && (
                        <span className="timeline-meta-item">
                          <MapPin size={14} />
                          <span>{selectedMilestone.location}</span>
                        </span>
                      )}
                    </div>

                    {selectedMilestone.description && (
                      <p className="modal-description">{selectedMilestone.description}</p>
                    )}
                  </div>
                </div>
              </Motion.div>
            </Motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <Footer />

      <style>{`
        .timeline-main {
          padding: 7.5rem 5% 3rem;
          min-height: 85vh;
        }

        .timeline-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 3.5rem;
        }

        .timeline-back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 1rem;
          border-radius: 999px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          font-size: 0.88rem;
          font-weight: 500;
          margin-bottom: 1.5rem;
        }

        .timeline-back-link:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        .timeline-page-title {
          font-size: clamp(2.2rem, 5vw, 3.4rem);
        }

        .timeline-stats-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .timeline-stat-pill {
          padding: 0.75rem 1.35rem !important;
          border-radius: 16px !important;
          display: inline-flex;
          align-items: center;
          gap: 0.65rem;
        }

        .timeline-stat-pill strong {
          font-size: 1.35rem;
          font-weight: 800;
        }

        .timeline-stat-pill span {
          font-size: 0.88rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .timeline-filters {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.55rem;
        }

        .timeline-filter-btn {
          padding: 0.5rem 1rem;
          border-radius: 999px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          font-size: 0.86rem;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
        }

        .timeline-filter-btn:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        .timeline-filter-btn.active {
          background: linear-gradient(135deg, var(--primary), var(--primary-hover));
          border-color: transparent;
          color: #ffffff;
          box-shadow: 0 8px 20px -6px var(--primary-glow);
        }

        /* Curved Stage */
        .timeline-stage {
          position: relative;
          padding: 2.5rem 0 3.5rem;
        }

        .timeline-curve-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .timeline-mobile-rail {
          display: none;
        }

        .timeline-rows {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 3.5rem;
        }

        .timeline-row {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 150px minmax(0, 1fr);
          align-items: center;
          gap: 1rem;
        }

        .timeline-center-col {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .timeline-node-dot {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: var(--glass-bg-solid);
          border: 2px solid var(--node-color, var(--primary));
          color: var(--node-color, var(--primary));
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 0 6px var(--bg-dark), 0 8px 22px -4px var(--primary-glow);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .timeline-node-dot.shift-left {
          transform: translateX(-28px);
        }

        .timeline-node-dot.shift-right {
          transform: translateX(28px);
        }

        .timeline-node-dot.is-highlighted {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.45);
          box-shadow: 0 0 0 6px var(--bg-dark), 0 0 28px var(--primary-glow);
        }

        .timeline-year-callout {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .timeline-year-callout--left {
          align-items: flex-start;
          padding-left: 0.75rem;
        }

        .timeline-year-callout--right {
          align-items: flex-end;
          padding-right: 0.75rem;
          text-align: right;
        }

        .timeline-year-badge {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.9rem;
          font-weight: 800;
          letter-spacing: -0.04em;
          background: linear-gradient(120deg, var(--text-main), var(--primary));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .timeline-date-sub {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        /* Shared TimelineCard styles */
        .timeline-card {
          padding: 1.55rem !important;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }

        .timeline-card.is-interactive {
          cursor: pointer;
        }

        .timeline-card.is-highlighted {
          border-color: rgba(var(--primary-rgb), 0.48);
          box-shadow: var(--glass-shadow-hover);
        }

        .timeline-card.is-hidden-entry {
          opacity: 0.62;
          border-style: dashed;
        }

        .timeline-card-top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .timeline-cat-pill,
        .timeline-highlight-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.32rem 0.75rem;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 600;
          border: 1px solid transparent;
        }

        .timeline-highlight-pill {
          color: var(--primary);
          background: var(--tag-bg);
          border-color: var(--tag-border);
        }

        .timeline-card-media {
          height: 155px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--glass-border);
          background: var(--modal-media-bg);
        }

        .timeline-card-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .timeline-card-title {
          font-size: 1.25rem;
          color: var(--text-main);
        }

        .timeline-card-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.55rem 1rem;
          font-size: 0.86rem;
          color: var(--text-muted);
        }

        .timeline-meta-org {
          font-weight: 600;
          color: var(--primary);
        }

        .timeline-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 0.32rem;
        }

        .timeline-card-desc {
          color: var(--text-secondary);
          font-size: 0.94rem;
          line-height: 1.68;
        }

        /* Empty State */
        .timeline-empty {
          max-width: 540px;
          margin: 2rem auto 4rem;
          padding: 3rem 2rem !important;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .timeline-empty-icon {
          width: 72px;
          height: 72px;
          border-radius: 22px;
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.35rem;
        }

        .timeline-empty p {
          color: var(--text-muted);
          max-width: 42ch;
        }

        .timeline-empty-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.85rem;
          margin-top: 0.75rem;
        }

        .timeline-detail-modal {
          max-width: 880px;
        }

        .timeline-modal-single {
          padding: 0.5rem;
        }

        /* Mobile & Tablet Responsive Adaptation */
        @media (max-width: 900px) {
          .timeline-curve-svg {
            display: none;
          }

          .timeline-mobile-rail {
            display: block;
            position: absolute;
            top: 1.5rem;
            bottom: 1.5rem;
            left: 22px;
            width: 3px;
            border-radius: 999px;
            background: var(--glass-border);
            overflow: hidden;
          }

          .timeline-mobile-rail-fill {
            width: 100%;
            height: 100%;
            transform-origin: top;
            background: linear-gradient(180deg, var(--primary), var(--secondary));
          }

          .timeline-rows {
            gap: 2rem;
          }

          .timeline-row {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            padding-left: 58px;
            position: relative;
            gap: 0.55rem;
          }

          .timeline-center-col {
            position: absolute;
            left: 2px;
            top: 0.85rem;
          }

          .timeline-node-dot,
          .timeline-node-dot.shift-left,
          .timeline-node-dot.shift-right {
            transform: none;
            width: 40px;
            height: 40px;
          }

          .timeline-row.is-left .timeline-slot--right,
          .timeline-row.is-right .timeline-slot--left {
            order: -1;
          }

          .timeline-year-callout--left,
          .timeline-year-callout--right {
            align-items: flex-start;
            text-align: left;
            padding: 0;
            flex-direction: row;
            align-items: baseline;
            gap: 0.75rem;
          }

          .timeline-year-badge {
            font-size: 1.35rem;
          }
        }
      `}</style>
    </PageTransition>
  );
};

export default Timeline;
