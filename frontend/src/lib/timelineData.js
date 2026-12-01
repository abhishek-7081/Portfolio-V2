export const TIMELINE_STORAGE_KEY = 'portfolio_timeline_milestones_v1';
export const TIMELINE_INITIALIZED_KEY = 'portfolio_timeline_initialized_v1';

export const TIMELINE_CATEGORIES = [
  { id: 'education', label: 'Education', color: '#38bdf8' },
  { id: 'work', label: 'Work Experience', color: '#8b5cf6' },
  { id: 'internship', label: 'Internship', color: '#34d399' },
  { id: 'project', label: 'Project', color: '#f59e0b' },
  { id: 'leadership', label: 'Leadership', color: '#ec4899' },
  { id: 'achievement', label: 'Achievement', color: '#fbbf24' },
  { id: 'milestone', label: 'Milestone', color: '#60a5fa' }
];

export const getCategoryMeta = (categoryId) =>
  TIMELINE_CATEGORIES.find((cat) => cat.id === categoryId) || TIMELINE_CATEGORIES[6];

export const extractYearLabel = (startDate = '', endDate = '', fallbackYear = '') => {
  if (`${fallbackYear}`.trim()) return `${fallbackYear}`.trim();
  const match = `${startDate}`.match(/\b(19|20)\d{2}\b/);
  if (match) return match[0];
  const endMatch = `${endDate}`.match(/\b(19|20)\d{2}\b/);
  if (endMatch) return endMatch[0];
  return 'Milestone';
};

export const formatMonthYear = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return `${dateValue}`;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const normalizeMilestone = (raw = {}, index = 0) => {
  const start_date = `${raw.start_date ?? ''}`.trim();
  const end_date = `${raw.end_date ?? ''}`.trim();
  const year = extractYearLabel(start_date, end_date, raw.year);

  return {
    id: `${raw.id || `tl-${Date.now()}-${index}`}`,
    title: `${raw.title ?? ''}`.trim(),
    description: `${raw.description ?? ''}`.trim(),
    category: TIMELINE_CATEGORIES.some((c) => c.id === raw.category) ? raw.category : 'milestone',
    organization: `${raw.organization ?? ''}`.trim(),
    start_date,
    end_date,
    year,
    location: `${raw.location ?? ''}`.trim(),
    image_url: `${raw.image_url ?? ''}`.trim(),
    highlighted: Boolean(raw.highlighted),
    display_order: Number.isFinite(Number(raw.display_order)) ? Number(raw.display_order) : index,
    visible: raw.visible !== undefined ? Boolean(raw.visible) : true,
    source: raw.source || 'custom',
    source_id: raw.source_id || ''
  };
};

export const sortMilestones = (items = []) =>
  [...items]
    .map((item, idx) => normalizeMilestone(item, idx))
    .sort((a, b) => a.display_order - b.display_order)
    .map((item, idx) => ({ ...item, display_order: idx }));

/**
 * Builds authentic timeline entries strictly from existing backend projects and certificates.
 * Never fabricates dates, companies, or credentials.
 */
export const buildMilestonesFromPortfolio = ({ projects = [], certificates = [] } = {}) => {
  const mapped = [];

  if (Array.isArray(certificates)) {
    certificates.forEach((cert) => {
      if (!cert?.title) return;
      const startDate = `${cert.date || formatMonthYear(cert.created_at) || ''}`.trim();
      mapped.push(
        normalizeMilestone(
          {
            id: `cert-${cert.id || cert._id || cert.title}`,
            title: cert.title,
            description: cert.organization
              ? `Earned certification from ${cert.organization}.`
              : 'Verified certification achievement.',
            category: 'achievement',
            organization: cert.organization || '',
            start_date: startDate,
            image_url: cert.image_url || '',
            highlighted: false,
            visible: true,
            source: 'certificate',
            source_id: `${cert.id || cert._id || ''}`
          },
          mapped.length
        )
      );
    });
  }

  if (Array.isArray(projects)) {
    projects.forEach((project) => {
      if (!project?.title) return;
      const startDate = formatMonthYear(project.created_at);
      const stackText =
        Array.isArray(project.tech_stack) && project.tech_stack.length > 0
          ? `Built with ${project.tech_stack.slice(0, 5).join(', ')}.`
          : '';
      mapped.push(
        normalizeMilestone(
          {
            id: `proj-${project.id || project._id || project.title}`,
            title: project.title,
            description: `${project.description || stackText}`.trim(),
            category: 'project',
            organization: 'Portfolio Project',
            start_date: startDate,
            image_url: project.image_url || '',
            highlighted: false,
            visible: true,
            source: 'project',
            source_id: `${project.id || project._id || ''}`
          },
          mapped.length
        )
      );
    });
  }

  return sortMilestones(mapped);
};

export const loadStoredTimeline = () => {
  try {
    const initialized = localStorage.getItem(TIMELINE_INITIALIZED_KEY) === 'true';
    const raw = localStorage.getItem(TIMELINE_STORAGE_KEY);
    if (!raw) {
      return { initialized, items: [] };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { initialized, items: [] };
    }
    return { initialized, items: sortMilestones(parsed) };
  } catch {
    return { initialized: false, items: [] };
  }
};

export const saveStoredTimeline = (items = []) => {
  const normalized = sortMilestones(items);
  try {
    localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem(TIMELINE_INITIALIZED_KEY, 'true');
    window.dispatchEvent(new CustomEvent('portfolio-timeline-updated', { detail: normalized }));
  } catch (error) {
    console.error('Failed to save timeline milestones to localStorage:', error);
  }
  return normalized;
};
