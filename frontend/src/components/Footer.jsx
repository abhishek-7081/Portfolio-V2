import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Footer = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleHomeAnchor = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>&copy; {new Date().getFullYear()} Abhishek Tripathi. All rights reserved.</p>
        <div className="footer-links">
          <a href="/#home" onClick={(e) => handleHomeAnchor(e, 'home')}>Home</a>
          <a href="/#projects" onClick={(e) => handleHomeAnchor(e, 'projects')}>Projects</a>
          <Link to="/timeline">Timeline</Link>
          <a href="/#contact" onClick={(e) => handleHomeAnchor(e, 'contact')}>Contact</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
