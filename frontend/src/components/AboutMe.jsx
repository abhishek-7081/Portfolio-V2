import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Download } from 'lucide-react';
import ProfileAuraImage from './ProfileAuraImage';
import { MagneticWrapper, RevealBlock, SplitHeadline } from './MotionPrimitives';
import { DEFAULT_PORTFOLIO_INFO } from '../lib/portfolioInfo';

const AboutMe = ({
  aboutText,
  resumeUrl,
  profileImageUrl,
  yearsExperience = 0,
  projectsCompleted = 0
}) => {
  const markdown = aboutText || DEFAULT_PORTFOLIO_INFO.about_text;
  const stats = [
    {
      value: `${yearsExperience}${yearsExperience > 0 ? '+' : ''}`,
      label: 'Years Experience'
    },
    {
      value: `${projectsCompleted}${projectsCompleted > 0 ? '+' : ''}`,
      label: 'Projects Completed'
    }
  ];

  return (
    <section id="about" className="about-section">
      <div className="container">
        <div className="section-header-group">
          <span className="section-eyebrow">01 / Overview</span>
          <SplitHeadline text="About Me" as="h2" className="section-title" />
        </div>

        <div className="about-content about-content-enhanced">
          <RevealBlock className="about-text" delay={0.05}>
            <div className="glass-card about-markdown-panel">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  a: ({ ...props }) => <a {...props} target="_blank" rel="noreferrer" />,
                  code: ({ inline, children, ...props }) =>
                    inline ? (
                      <code className="about-inline-code" {...props}>
                        {children}
                      </code>
                    ) : (
                      <code className="about-block-code" {...props}>
                        {children}
                      </code>
                    )
                }}
              >
                {markdown}
              </ReactMarkdown>

              {resumeUrl && (
                <div className="about-resume-row">
                  <MagneticWrapper>
                    <a
                      href={resumeUrl}
                      download
                      className="btn btn-primary"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download size={17} />
                      <span>Download Resume</span>
                    </a>
                  </MagneticWrapper>
                </div>
              )}
            </div>
          </RevealBlock>

          <RevealBlock className="about-visual-stack" delay={0.14}>
            <div className="glass-card about-image-card imggayab">
              <ProfileAuraImage
                src={profileImageUrl}
                alt="About profile"
                variant="about"
                fallbackLabel="AT"
              />
            </div>

            <div className="about-stats-grid">
              {stats.map((stat) => (
                <div key={stat.label} className="stat glass-card">
                  <h3 className="gradient-text">{stat.value}</h3>
                  <p>{stat.label}</p>
                </div>
              ))}
            </div>
          </RevealBlock>
        </div>

        <style>{`
          .about-content-enhanced {
            display: flex;
            gap: 2.5rem;
            align-items: stretch;
          }

          .about-text {
            flex: 1.7;
          }

          .about-markdown-panel {
            padding: 2.25rem;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }

          .about-markdown-panel p,
          .about-markdown-panel li,
          .about-markdown-panel blockquote {
            font-size: 1.03rem;
            line-height: 1.82;
            color: var(--text-secondary);
          }

          .about-markdown-panel p + p,
          .about-markdown-panel ul,
          .about-markdown-panel ol,
          .about-markdown-panel blockquote {
            margin-top: 1rem;
          }

          .about-markdown-panel ul,
          .about-markdown-panel ol {
            padding-left: 1.35rem;
          }

          .about-markdown-panel li + li {
            margin-top: 0.45rem;
          }

          .about-markdown-panel strong {
            color: var(--text-main);
          }

          .about-markdown-panel a {
            color: var(--primary);
            text-decoration: underline;
            text-underline-offset: 0.2rem;
          }

          .about-markdown-panel blockquote {
            border-left: 3px solid var(--primary);
            padding-left: 1rem;
          }

          .about-markdown-panel pre {
            margin-top: 1rem;
          }

          .about-inline-code,
          .about-block-code {
            font-family: 'JetBrains Mono', monospace;
            background: var(--tag-bg);
            border: 1px solid var(--tag-border);
            color: var(--text-main);
            border-radius: 8px;
          }

          .about-inline-code {
            padding: 0.15rem 0.45rem;
            font-size: 0.9em;
          }

          .about-block-code {
            display: block;
            white-space: pre-wrap;
            padding: 1rem;
            margin-top: 1rem;
          }

          .about-resume-row {
            margin-top: 2rem;
            padding-top: 1.5rem;
            border-top: 1px solid var(--glass-border);
          }

          .about-visual-stack {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
            min-width: min(350px, 100%);
          }

          .about-image-card {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 22rem;
            overflow: hidden;
          }

          .about-stats-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.15rem;
          }

          .stat.glass-card {
            padding: 1.5rem 1.25rem;
            text-align: center;
          }

          .stat.glass-card h3 {
            font-size: 2.35rem;
            margin-bottom: 0.35rem;
          }

          .stat.glass-card p {
            color: var(--text-muted);
            font-size: 0.9rem;
            font-weight: 500;
          }

          @media (max-width: 1024px) {
            .about-content-enhanced {
              flex-direction: column;
            }

            .imggayab {
              display: none;
            }

            .about-visual-stack {
              min-width: 0;
            }
          }

          @media (max-width: 768px) {
            .about-markdown-panel {
              padding: 1.5rem;
            }
          }

          @media (max-width: 520px) {
            .about-stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </section>
  );
};

export default AboutMe;
