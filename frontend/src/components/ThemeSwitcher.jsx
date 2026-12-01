import React from 'react';
import { Sun, Moon, Palette } from 'lucide-react';
import { motion as Motion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

const ThemeSwitcher = () => {
  const { theme, changeTheme } = useTheme();

  const themes = [
    { id: 'light', icon: Sun, label: 'Light' },
    { id: 'dark', icon: Moon, label: 'Dark Slate' },
    { id: 'navy', icon: Palette, label: 'Navy' }
  ];

  return (
    <div className="theme-switcher" role="group" aria-label="Theme selector">
      {themes.map((item) => {
        const isActive = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`theme-btn ${isActive ? 'active' : ''}`}
            onClick={() => changeTheme(item.id)}
            aria-label={`${item.label} theme`}
            aria-pressed={isActive}
            title={`${item.label} theme`}
          >
            {isActive && (
              <Motion.span
                layoutId="active-theme-pill"
                className="theme-btn-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="theme-btn-icon">
              {React.createElement(item.icon, { size: 15 })}
            </span>
          </button>
        );
      })}
      <style>{`
        .theme-switcher {
          display: inline-flex;
          align-items: center;
          background: var(--input-bg);
          border-radius: 999px;
          padding: 4px;
          gap: 3px;
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: inset 0 1px 0 var(--glass-highlight);
        }
        .theme-btn {
          position: relative;
          background: transparent;
          border: none;
          width: 32px;
          height: 30px;
          border-radius: 999px;
          color: var(--text-muted);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease;
        }
        .theme-btn:hover {
          color: var(--primary);
        }
        .theme-btn.active {
          color: #ffffff;
        }
        .theme-btn-pill {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          box-shadow: 0 4px 14px var(--primary-glow);
        }
        .theme-btn-icon {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </div>
  );
};

export default ThemeSwitcher;
