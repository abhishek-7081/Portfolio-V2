import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion as Motion } from 'motion/react';
import '../styles/global.css';
import ThemeSwitcher from './ThemeSwitcher';
import { EASE_PREMIUM } from '../lib/motionConfig';

const SECTION_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' }
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  const isTimelinePage = location.pathname === '/timeline';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isTimelinePage) return undefined;

    const sectionEls = SECTION_ITEMS
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (sectionEls.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );

    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isTimelinePage]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSectionClick = (e, sectionId) => {
    e.preventDefault();
    setIsOpen(false);

    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  return (
    <>
      <nav className={`navbar-container ${scrolled ? 'scrolled' : ''}`} aria-label="Primary navigation">
        <div className="navbar-capsule">
          <div className="nav-brand">
            <Link
              to="/"
              className="gradient-text"
              onClick={(e) => {
                if (location.pathname === '/') {
                  handleSectionClick(e, 'home');
                }
              }}
            >
              Abhishek.
            </Link>
          </div>

          {/* Desktop Links */}
          <ul className="nav-links desktop-only">
            {SECTION_ITEMS.map((item) => {
              const isActive = !isTimelinePage && activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`/#${item.id}`}
                    className={`nav-link-item ${isActive ? 'is-active' : ''}`}
                    onClick={(e) => handleSectionClick(e, item.id)}
                  >
                    {isActive && (
                      <Motion.span
                        layoutId="nav-active-pill"
                        className="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                    <span className="nav-link-label">{item.label}</span>
                  </a>
                </li>
              );
            })}
            <li>
              <Link
                to="/timeline"
                className={`nav-link-item ${isTimelinePage ? 'is-active' : ''}`}
              >
                {isTimelinePage && (
                  <Motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="nav-link-label">Timeline</span>
              </Link>
            </li>
          </ul>

          {/* Action Controls */}
          <div className="nav-actions">
            <ThemeSwitcher />
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            className="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsOpen(false)}
          >
            <Motion.aside
              className="mobile-nav"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: EASE_PREMIUM }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-nav-header">
                <span className="gradient-text" style={{ fontWeight: 800, fontSize: '1.25rem' }}>
                  Navigation
                </span>
                <button
                  type="button"
                  className="close-mobile-btn"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={24} />
                </button>
              </div>

              <ul className="mobile-links">
                {SECTION_ITEMS.map((item, idx) => (
                  <Motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx, duration: 0.3 }}
                  >
                    <a
                      href={`/#${item.id}`}
                      className={!isTimelinePage && activeSection === item.id ? 'active' : ''}
                      onClick={(e) => handleSectionClick(e, item.id)}
                    >
                      {item.label}
                    </a>
                  </Motion.li>
                ))}
                <Motion.li
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.26, duration: 0.3 }}
                >
                  <Link
                    to="/timeline"
                    className={isTimelinePage ? 'active' : ''}
                    onClick={() => setIsOpen(false)}
                  >
                    Timeline
                  </Link>
                </Motion.li>
              </ul>
            </Motion.aside>
          </Motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .navbar-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: center;
          padding: 1.15rem 1.5rem;
          z-index: 1200;
          transition: padding 0.35s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .navbar-container.scrolled {
          padding: 0.75rem 1.5rem;
        }

        .navbar-capsule {
          pointer-events: auto;
          width: 100%;
          max-width: 1200px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.68rem 1.4rem;
          border-radius: 999px;
          background: var(--nav-bg);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid var(--nav-border);
          box-shadow: var(--glass-shadow);
          transition: background 0.35s ease, box-shadow 0.35s ease, padding 0.35s ease;
        }

        .navbar-container.scrolled .navbar-capsule {
          background: var(--nav-scrolled-bg);
          box-shadow: var(--glass-shadow-hover);
        }

        .nav-brand a {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.42rem;
          font-weight: 800;
          letter-spacing: -0.04em;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          list-style: none;
        }

        .nav-link-item {
          position: relative;
          display: inline-flex;
          align-items: center;
          padding: 0.48rem 0.9rem;
          border-radius: 999px;
          color: var(--text-muted);
          font-weight: 500;
          font-size: 0.92rem;
          transition: color 0.22s ease;
        }

        .nav-link-item:hover {
          color: var(--text-main);
        }

        .nav-link-item.is-active {
          color: var(--text-main);
          font-weight: 600;
        }

        .nav-active-pill {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
          box-shadow: inset 0 1px 0 var(--glass-highlight);
        }

        .nav-link-label {
          position: relative;
          z-index: 1;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 0.85rem;
        }

        .mobile-menu-toggle {
          display: none;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }

        .mobile-menu-toggle:hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        .mobile-nav-backdrop {
          position: fixed;
          inset: 0;
          background: var(--modal-overlay);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 2200;
          display: flex;
          justify-content: flex-end;
        }

        .mobile-nav {
          width: min(84vw, 340px);
          height: 100%;
          background: var(--mobile-nav-bg);
          border-left: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow-hover);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .mobile-nav-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--glass-border);
        }

        .close-mobile-btn {
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .mobile-links {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .mobile-links a {
          display: block;
          padding: 0.9rem 1.15rem;
          border-radius: 14px;
          color: var(--text-secondary);
          font-size: 1.15rem;
          font-weight: 600;
          border: 1px solid transparent;
          transition: var(--transition);
        }

        .mobile-links a:hover,
        .mobile-links a.active {
          background: var(--tag-bg);
          border-color: var(--tag-border);
          color: var(--primary);
        }

        @media (max-width: 992px) {
          .desktop-only {
            display: none;
          }
          .mobile-menu-toggle {
            display: inline-flex;
          }
          .navbar-container {
            padding: 0.85rem 1rem;
          }
          .navbar-capsule {
            padding: 0.58rem 1rem;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;
