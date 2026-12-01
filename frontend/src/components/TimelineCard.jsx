import React from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  Code2,
  Flag,
  GraduationCap,
  MapPin,
  Sparkles,
  Trophy,
  Users
} from 'lucide-react';
import { getCategoryMeta } from '../lib/timelineData';

export const CategoryIconBadge = ({ category, size = 14 }) => {
  switch (category) {
    case 'education':
      return <GraduationCap size={size} />;
    case 'work':
      return <Briefcase size={size} />;
    case 'internship':
      return <Building2 size={size} />;
    case 'project':
      return <Code2 size={size} />;
    case 'leadership':
      return <Users size={size} />;
    case 'achievement':
      return <Trophy size={size} />;
    default:
      return <Flag size={size} />;
  }
};

const TimelineCard = ({ milestone, onSelect, compact = false }) => {
  const meta = getCategoryMeta(milestone.category);
  const dateRange = [milestone.start_date, milestone.end_date].filter(Boolean).join(' — ');

  return (
    <article
      className={`timeline-card glass-card ${milestone.highlighted ? 'is-highlighted' : ''} ${
        !milestone.visible ? 'is-hidden-entry' : ''
      } ${onSelect ? 'is-interactive' : ''}`}
      onClick={onSelect ? () => onSelect(milestone) : undefined}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(milestone);
              }
            }
          : undefined
      }
    >
      <div className="timeline-card-top">
        <span
          className="timeline-cat-pill"
          style={{
            color: meta.color,
            background: `${meta.color}1a`,
            borderColor: `${meta.color}40`
          }}
        >
          <CategoryIconBadge category={milestone.category} size={14} />
          <span>{meta.label}</span>
        </span>

        {milestone.highlighted && (
          <span className="timeline-highlight-pill" title="Highlighted Milestone">
            <Sparkles size={13} />
            <span>Key Milestone</span>
          </span>
        )}
      </div>

      {milestone.image_url && !compact && (
        <div className="timeline-card-media">
          <img src={milestone.image_url} alt={milestone.title} loading="lazy" />
        </div>
      )}

      <h3 className="timeline-card-title">{milestone.title}</h3>

      {(milestone.organization || dateRange || milestone.location) && (
        <div className="timeline-card-meta">
          {milestone.organization && (
            <span className="timeline-meta-org">{milestone.organization}</span>
          )}
          {dateRange && (
            <span className="timeline-meta-item">
              <Calendar size={13} />
              <span>{dateRange}</span>
            </span>
          )}
          {milestone.location && (
            <span className="timeline-meta-item">
              <MapPin size={13} />
              <span>{milestone.location}</span>
            </span>
          )}
        </div>
      )}

      {milestone.description && (
        <p className="timeline-card-desc">
          {compact && milestone.description.length > 140
            ? `${milestone.description.slice(0, 140)}...`
            : milestone.description}
        </p>
      )}
    </article>
  );
};

export default TimelineCard;
