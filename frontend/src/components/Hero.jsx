import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, Sparkles } from 'lucide-react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import ProfileAuraImage from './ProfileAuraImage';
import { MagneticWrapper } from './MotionPrimitives';
import { EASE_PREMIUM } from '../lib/motionConfig';
import { DEFAULT_PORTFOLIO_INFO, getMarkdownExcerpt } from '../lib/portfolioInfo';
import '../styles/global.css';

const TYPING_SPEED = 95;
const DELETING_SPEED = 55;
const HOLD_DURATION = 1800;

const Hero = ({ info }) => {
  const shouldReduceMotion = useReducedMotion();
  const roles = useMemo(
    () => (info?.hero_roles?.length ? info.hero_roles : DEFAULT_PORTFOLIO_INFO.hero_roles),
    [info?.hero_roles]
  );
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedRole, setTypedRole] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const activeRole = roles[roleIndex] || '';

    if (!activeRole) return undefined;

    if (roles.length === 1 && typedRole === activeRole) {
      return undefined;
    }

    const shouldPause = !isDeleting && typedRole === activeRole;
    const shouldAdvance = isDeleting && typedRole.length === 0;
    const delay = shouldPause ? HOLD_DURATION : isDeleting ? DELETING_SPEED : TYPING_SPEED;

    const timeoutId = window.setTimeout(() => {
      if (shouldPause) {
        setIsDeleting(true);
        return;
      }

      if (shouldAdvance) {
        setIsDeleting(false);
        setRoleIndex((previous) => (previous + 1) % roles.length);
        return;
      }

      setTypedRole(
        isDeleting
          ? activeRole.slice(0, typedRole.length - 1)
          : activeRole.slice(0, typedRole.length + 1)
      );
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [typedRole, isDeleting, roleIndex, roles]);

  const heroDescription =
    getMarkdownExcerpt(info?.about_text, 170) ||
    'Crafting digital experiences with precision and passion. Specialist in building high-performance web applications using modern technologies.';

  const fadeUp = (delay = 0) =>
    shouldReduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.35, delay } }
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: EASE_PREMIUM }
        };

  return (
    <section id="home" className="hero-section">
      <div className="container hero-container">
        <div className="hero-content">
          <Motion.div className="hero-badges-row" {...fadeUp(0.05)}>
            <span className="hero-pill">
              <Sparkles size={14} />
              <span>Full-Stack Software Engineer</span>
            </span>
            {info?.location && (
              <span className="hero-pill hero-pill--subtle">
                <MapPin size={13} />
                <span>{info.location}</span>
              </span>
            )}
          </Motion.div>

          <Motion.h1 className="hero-title" {...fadeUp(0.14)}>
            Hi, I&apos;m <span className="gradient-text">Abhishek Tripathi</span>
          </Motion.h1>

          <Motion.div className="hero-typing-shell" aria-label="Current role" {...fadeUp(0.22)}>
            <span className="hero-typing-prefix mono-label">&gt;_</span>
            <span className="hero-typing-text">{typedRole || roles[roleIndex]}</span>
            <span className="hero-typing-caret" aria-hidden="true" />
          </Motion.div>

          <Motion.p className="hero-description" {...fadeUp(0.3)}>
            {heroDescription}
          </Motion.p>

          <Motion.div className="hero-buttons" {...fadeUp(0.38)}>
            <MagneticWrapper>
              <a href="#projects" className="btn btn-primary">
                <span>My Work</span>
                <ArrowRight size={17} />
              </a>
            </MagneticWrapper>

            <MagneticWrapper>
              <a href="#contact" className="btn btn-secondary">
                Get in Touch
              </a>
            </MagneticWrapper>

            <MagneticWrapper>
              <Link to="/timeline" className="btn btn-outline">
                <Compass size={16} />
                <span>Journey</span>
              </Link>
            </MagneticWrapper>
          </Motion.div>
        </div>

        <Motion.div
          className="hero-image-container"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.2, ease: EASE_PREMIUM }}
        >
          <ProfileAuraImage
            src={info?.profile_image_url}
            alt="Profile"
            variant="hero"
            fallbackLabel="AT"
          />
        </Motion.div>
      </div>

      <style>{`
        .hero-section {
          min-height: 100vh;
          padding-top: 7.5rem;
          padding-bottom: 4.5rem;
        }

        .hero-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          gap: 3.5rem;
        }

        .hero-content {
          position: relative;
          flex: 1;
          max-width: 620px;
        }

        .hero-badges-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem;
          margin-bottom: 1.35rem;
        }

        .hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.42rem 0.9rem;
          border-radius: 999px;
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
          color: var(--primary);
          font-size: 0.82rem;
          font-weight: 600;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          box-shadow: inset 0 1px 0 var(--glass-highlight);
        }

        .hero-pill--subtle {
          background: var(--glass-bg);
          border-color: var(--glass-border);
          color: var(--text-secondary);
        }

        .hero-title {
          font-size: clamp(2.6rem, 5.4vw, 4.35rem);
          line-height: 1.03;
          letter-spacing: -0.04em;
          margin-bottom: 1.1rem;
          color: var(--text-main);
        }

        .hero-typing-shell {
          min-height: 3.1rem;
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.35rem 1rem;
          margin-bottom: 1.35rem;
          border-radius: 14px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          font-size: clamp(1.1rem, 2.1vw, 1.55rem);
          font-weight: 600;
          color: var(--text-secondary);
        }

        .hero-typing-prefix {
          color: var(--primary);
          font-size: 0.95em;
        }

        .hero-typing-text {
          display: inline-block;
        }

        .hero-typing-caret {
          width: 3px;
          height: 1.05em;
          border-radius: 999px;
          background: var(--typing-caret);
          box-shadow: 0 0 12px var(--typing-caret);
          animation: caretBlink 1s step-end infinite;
        }

        .hero-description {
          max-width: 38rem;
          font-size: 1.08rem;
          line-height: 1.7;
          color: var(--text-muted);
          margin-bottom: 2.2rem;
        }

        .hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
          align-items: center;
        }

        .hero-image-container {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: min(410px, 80vw);
        }

        @media (max-width: 992px) {
          .hero-section {
            padding-top: 6.5rem;
            min-height: auto;
          }

          .hero-container {
            flex-direction: column;
            text-align: center;
            gap: 3rem;
          }

          .hero-badges-row {
            justify-content: center;
          }

          .hero-typing-shell {
            justify-content: center;
          }

          .hero-description {
            margin-left: auto;
            margin-right: auto;
          }

          .hero-buttons {
            justify-content: center;
          }

          .hero-image-container {
            min-width: 0;
          }
        }

        @media (max-width: 540px) {
          .hero-buttons {
            flex-direction: column;
            width: 100%;
          }

          .hero-buttons .magnetic-wrapper,
          .hero-buttons .btn {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
};

export default Hero;
