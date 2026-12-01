import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Compass,
  ExternalLink,
  LogOut,
  Menu,
  Settings,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AdminProjects from '../components/AdminProjects';
import AdminCertificates from '../components/AdminCertificates';
import AdminTimeline from '../components/AdminTimeline';
import AdminSettings from '../components/AdminSettings';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { AmbientBackdrop, PageTransition } from '../components/MotionPrimitives';
import '../styles/global.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const tabs = [
    { id: 'projects', label: 'Projects', icon: <Briefcase size={19} /> },
    { id: 'certificates', label: 'Certificates', icon: <Award size={19} /> },
    { id: 'timeline', label: 'Timeline', icon: <Compass size={19} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={19} /> }
  ];

  return (
    <PageTransition className="admin-layout">
      <AmbientBackdrop />

      {/* Sidebar */}
      <aside className={`admin-sidebar glass-card ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2 className="brand">Admin.</h2>
          <button
            type="button"
            className="mobile-close"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="icon">{tab.icon}</span>
              <span className="label">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <p className="email">{user?.email}</p>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header glass-card">
          <div className="admin-header-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <Menu size={22} />
            </button>
            <div className="header-title">
              <h1>{tabs.find((t) => t.id === activeTab)?.label} Dashboard</h1>
            </div>
          </div>

          <div className="admin-header-right">
            <Link to="/timeline" className="btn btn-outline btn-sm">
              <Compass size={15} />
              <span>Timeline</span>
            </Link>
            <Link to="/" className="btn btn-outline btn-sm">
              <ExternalLink size={15} />
              <span>Portfolio</span>
            </Link>
            <ThemeSwitcher />
          </div>
        </header>

        <div className="dashboard-content">
          {activeTab === 'projects' && <AdminProjects />}
          {activeTab === 'certificates' && <AdminCertificates />}
          {activeTab === 'timeline' && <AdminTimeline />}
          {activeTab === 'settings' && <AdminSettings />}
        </div>
      </main>

      <style>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          color: var(--text-main);
          position: relative;
        }

        .admin-sidebar {
          width: 270px;
          height: 100vh;
          border-radius: 0 !important;
          border-top: none;
          border-bottom: none;
          border-left: none;
          display: flex;
          flex-direction: column;
          padding: 1.75rem 1rem;
          position: sticky;
          top: 0;
          z-index: 100;
          transition: transform 0.3s ease;
          flex-shrink: 0;
        }

        .admin-sidebar:hover {
          transform: none;
        }

        .admin-sidebar.closed {
          transform: translateX(-100%);
          position: fixed;
          left: 0;
          top: 0;
        }

        .sidebar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.25rem;
          padding: 0 0.75rem;
        }

        .sidebar-header .brand {
          font-size: 1.55rem;
          background: linear-gradient(120deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .mobile-close {
          display: none;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          border-radius: 50%;
          width: 34px;
          height: 34px;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          cursor: pointer;
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.45rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.9rem;
          padding: 0.9rem 1rem;
          border-radius: 14px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--text-muted);
          font-size: 0.96rem;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
          text-align: left;
        }

        .nav-item:hover {
          background: var(--surface-subtle);
          color: var(--text-main);
        }

        .nav-item.active {
          background: var(--tag-bg);
          border-color: var(--tag-border);
          color: var(--primary);
          font-weight: 600;
        }

        .sidebar-footer {
          margin-top: auto;
          padding: 1.5rem 0.75rem 0;
          border-top: 1px solid var(--glass-border);
        }

        .user-info .email {
          font-size: 0.82rem;
          color: var(--text-muted);
          margin-bottom: 0.9rem;
          word-break: break-all;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #ef4444;
          background: none;
          border: none;
          cursor: pointer;
          font-weight: 600;
          transition: opacity 0.2s ease;
        }

        .logout-btn:hover {
          opacity: 0.75;
        }

        .admin-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          padding: 1.5rem 2rem 3rem;
        }

        .admin-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.35rem !important;
          margin-bottom: 1.75rem;
        }

        .admin-header:hover {
          transform: none;
        }

        .admin-header-left,
        .admin-header-right {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          flex-wrap: wrap;
        }

        .menu-toggle {
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          color: var(--text-main);
          width: 40px;
          height: 40px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          cursor: pointer;
        }

        .header-title h1 {
          font-size: clamp(1.25rem, 2.5vw, 1.65rem);
        }

        .dashboard-content {
          animation: fadeIn 0.4s ease-out;
        }

        @media (max-width: 860px) {
          .admin-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            background: var(--glass-bg-solid);
          }
          .mobile-close {
            display: inline-flex;
          }
          .admin-main {
            padding: 1rem;
          }
        }
      `}</style>
    </PageTransition>
  );
};

export default Admin;
