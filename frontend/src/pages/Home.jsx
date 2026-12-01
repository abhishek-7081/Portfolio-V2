import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import AboutMe from '../components/AboutMe';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Certificates from '../components/Certificates';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import Loader from '../components/Loader';
import { AmbientBackdrop, PageTransition, ScrollProgressBar } from '../components/MotionPrimitives';
import { api } from '../api/portfolioApi';
import { normalizePortfolioInfo } from '../lib/portfolioInfo';
import '../styles/global.css';

const Home = () => {
  const [portfolioData, setPortfolioData] = useState({
    projects: [],
    certificates: [],
    info: null
  });
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [projects, certificates, info] = await Promise.all([
          api.getProjects().catch(() => []),
          api.getCertificates().catch(() => []),
          api.getPortfolioInfo().catch(() => ({}))
        ]);
        if (!active) return;
        setPortfolioData({
          projects: Array.isArray(projects) ? projects : [],
          certificates: Array.isArray(certificates) ? certificates : [],
          info: normalizePortfolioInfo(info)
        });
      } catch (error) {
        console.error('Error fetching portfolio data:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || !location.hash) return undefined;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [loading, location.hash]);

  if (loading) {
    return <Loader variant="home" />;
  }

  return (
    <PageTransition className="home-container">
      <ScrollProgressBar />
      <AmbientBackdrop />
      <Navbar />
      <main>
        <Hero info={portfolioData.info} />
        <AboutMe
          aboutText={portfolioData.info?.about_text}
          resumeUrl={portfolioData.info?.resume_url}
          profileImageUrl={portfolioData.info?.profile_image_url}
          yearsExperience={portfolioData.info?.years_experience}
          projectsCompleted={portfolioData.info?.projects_completed}
        />
        <Skills skills={portfolioData.info?.skills} />
        <Projects projects={portfolioData.projects} />
        <Certificates certificates={portfolioData.certificates} />
        <Contact info={portfolioData.info} />
      </main>
      <Footer />
    </PageTransition>
  );
};

export default Home;
