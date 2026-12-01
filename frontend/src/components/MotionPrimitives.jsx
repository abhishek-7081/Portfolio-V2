import React, { useRef, useState } from 'react';
import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useSpring
} from 'motion/react';
import { EASE_PREMIUM, VIEWPORT_ONCE } from '../lib/motionConfig';

/**
 * Top hairline scroll-progress indicator driven by Motion useScroll + useSpring.
 */
export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001
  });

  return (
    <Motion.div
      className="scroll-progress-bar"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
};

/**
 * Ambient glossy gradient orbs in the background. Static when reduced-motion is enabled.
 */
export const AmbientBackdrop = () => (
  <div className="ambient-backdrop" aria-hidden="true">
    <span className="ambient-orb ambient-orb--primary" />
    <span className="ambient-orb ambient-orb--secondary" />
    <span className="ambient-grid" />
  </div>
);

/**
 * Smooth route/page wrapper with transform + opacity entrance.
 */
export const PageTransition = ({ children, className = '' }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Motion.div
      className={className}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.42, ease: EASE_PREMIUM }}
    >
      {children}
    </Motion.div>
  );
};

/**
 * Scroll-triggered section/block reveal using GPU-only transform & opacity.
 */
export const RevealBlock = ({
  children,
  className = '',
  delay = 0,
  y = 24,
  style
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Motion.div
      className={className}
      style={style}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.55, delay, ease: EASE_PREMIUM }}
    >
      {children}
    </Motion.div>
  );
};

const gridVariants = {
  hidden: {},
  visible: (stagger = 0.07) => ({
    transition: {
      staggerChildren: stagger,
      delayChildren: 0.04
    }
  })
};

const itemVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE_PREMIUM }
  }
};

/**
 * Staggered container for card grids and lists.
 */
export const StaggerGrid = ({
  children,
  className = '',
  stagger = 0.07,
  style
}) => (
  <Motion.div
    className={className}
    style={style}
    variants={gridVariants}
    custom={stagger}
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
  >
    {children}
  </Motion.div>
);

export const StaggerItem = ({ children, className = '', style, onClick }) => (
  <Motion.div
    className={className}
    style={style}
    variants={itemVariants}
    onClick={onClick}
  >
    {children}
  </Motion.div>
);

/**
 * Word-level staggered heading reveal for crisp editorial typography.
 */
export const SplitHeadline = ({
  text,
  as: Tag = 'h2',
  className = '',
  delay = 0
}) => {
  const shouldReduceMotion = useReducedMotion();
  const words = `${text || ''}`.trim().split(/\s+/).filter(Boolean);

  if (shouldReduceMotion) {
    return React.createElement(Tag, { className }, text);
  }

  return React.createElement(
    Tag,
    { className, 'aria-label': text },
    words.map((word, idx) => (
      <span
        key={`${word}-${idx}`}
        style={{
          display: 'inline-block',
          overflow: 'hidden',
          verticalAlign: 'bottom',
          marginRight: idx < words.length - 1 ? '0.28em' : 0
        }}
      >
        <Motion.span
          style={{ display: 'inline-block' }}
          initial={{ y: '105%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{
            duration: 0.5,
            delay: delay + idx * 0.055,
            ease: EASE_PREMIUM
          }}
        >
          {word}
        </Motion.span>
      </span>
    ))
  );
};

/**
 * Tactile magnetic button/link wrapper. Automatically disables pointer pull on touch or reduced-motion.
 */
export const MagneticWrapper = ({ children, className = '', strength = 0.22 }) => {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    if (shouldReduceMotion || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - centerX) * strength,
      y: (e.clientY - centerY) * strength
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <Motion.div
      ref={ref}
      className={`magnetic-wrapper ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 280, damping: 20, mass: 0.45 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
    >
      {children}
    </Motion.div>
  );
};
