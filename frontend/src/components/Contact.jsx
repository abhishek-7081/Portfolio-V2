import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import { FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { MagneticWrapper, RevealBlock, SplitHeadline } from './MotionPrimitives';
import '../styles/global.css';

const Contact = ({ info }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const contactEmail = info?.email || 'abhi1golu@gmail.com';
  const contactLocation = info?.location || 'Greater Noida, India';

  const socialLinks = useMemo(
    () =>
      [
        {
          id: 'github',
          label: 'GitHub',
          href: info?.social_links?.github,
          Icon: FaGithub,
          color: 'var(--text-main)'
        },
        {
          id: 'linkedin',
          label: 'LinkedIn',
          href: info?.social_links?.linkedin,
          Icon: FaLinkedinIn,
          color: '#0A66C2'
        },
        {
          id: 'twitter',
          label: 'Twitter / X',
          href: info?.social_links?.twitter,
          Icon: FaXTwitter,
          color: 'var(--text-main)'
        },
        {
          id: 'instagram',
          label: 'Instagram',
          href: info?.social_links?.instagram,
          Icon: FaInstagram,
          color: '#E4405F'
        }
      ].filter((item) => item.href),
    [info?.social_links]
  );

  const onSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    const formData = new FormData(event.target);
    formData.append('access_key', '38a79457-2127-4717-9fec-439c100d61e4');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setSubmitStatus('success');
        event.target.reset();
      } else {
        setSubmitStatus('error');
      }
    } catch {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="section-header-group">
          <span className="section-eyebrow">05 / Connect</span>
          <SplitHeadline text="Get In Touch" as="h2" className="section-title" />
          <p className="section-lead">
            Have a project in mind or just want to say hi? My inbox is always open!
          </p>
        </div>

        <div className="contact-grid">
          <RevealBlock className="contact-info-cards" delay={0.05}>
            <div className="contact-info-card glass-card">
              <div className="icon-box">
                <Mail color="var(--primary)" size={24} />
              </div>
              <div>
                <h4>Email Me</h4>
                <a href={`mailto:${contactEmail}`} className="contact-link-value">
                  {contactEmail}
                </a>
              </div>
            </div>

            <div className="contact-info-card glass-card">
              <div className="icon-box icon-box--secondary">
                <MapPin color="var(--secondary)" size={24} />
              </div>
              <div>
                <h4>Location</h4>
                <p>{contactLocation}</p>
              </div>
            </div>

            <div className="contact-info-card glass-card">
              <div className="icon-box">
                <Phone color="var(--primary)" size={24} />
              </div>
              <div>
                <h4>Let&apos;s Connect</h4>
                {socialLinks.length > 0 ? (
                  <div className="social-icons">
                    {socialLinks.map((item) => (
                      <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" title={item.label} aria-label={item.label}>
                        {React.createElement(item.Icon, { color: item.color, size: 19 })}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="contact-muted-note">Open for opportunities &amp; collaborations</p>
                )}
              </div>
            </div>
          </RevealBlock>

          <RevealBlock className="contact-form-wrapper glass-card" delay={0.14}>
            {submitStatus === 'success' ? (
              <div className="success-message">
                <CheckCircle size={56} color="#10b981" />
                <h3>Message Sent!</h3>
                <p>Thank you for reaching out. I&apos;ll get back to you as soon as possible.</p>
                <button type="button" className="btn btn-primary" onClick={() => setSubmitStatus(null)}>
                  Send Another
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="contact-form-main">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name">Full Name</label>
                    <input id="contact-name" type="text" name="name" className="form-input" placeholder="Abhi" required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address</label>
                    <input id="contact-email" type="email" name="email" className="form-input" placeholder="abhi@gmail.com" required />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <input id="contact-subject" type="text" name="subject" className="form-input" placeholder="Project Inquiry" required />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message">Your Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-textarea"
                    placeholder="Tell me about your project..."
                    rows="5"
                    required
                  />
                </div>

                <MagneticWrapper className="submit-btn-wrap">
                  <button type="submit" className="btn btn-primary submit-btn" disabled={isSubmitting}>
                    {isSubmitting ? (
                      'Sending...'
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send size={17} />
                      </>
                    )}
                  </button>
                </MagneticWrapper>

                {submitStatus === 'error' && (
                  <p className="error-text">
                    <AlertCircle size={16} /> Oops! Something went wrong. Please try again.
                  </p>
                )}
              </form>
            )}
          </RevealBlock>
        </div>
      </div>

      <style>{`
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.45fr;
          gap: 2rem;
        }

        .contact-info-cards {
          display: flex;
          flex-direction: column;
          gap: 1.35rem;
        }

        .contact-info-card {
          display: flex;
          align-items: center;
          gap: 1.35rem;
          padding: 1.6rem !important;
        }

        .icon-box {
          width: 56px;
          height: 56px;
          flex-shrink: 0;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
        }

        .icon-box--secondary {
          background: rgba(var(--secondary-rgb), 0.12);
          border-color: rgba(var(--secondary-rgb), 0.25);
        }

        .contact-info-card h4 {
          font-size: 0.78rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.12em;
          margin-bottom: 0.35rem;
        }

        .contact-info-card p,
        .contact-link-value {
          font-size: 1.05rem;
          font-weight: 500;
          color: var(--text-main);
          word-break: break-word;
        }

        .contact-muted-note {
          font-size: 0.94rem !important;
          color: var(--text-muted) !important;
        }

        .contact-link-value:hover {
          color: var(--primary);
        }

        .social-icons {
          display: flex;
          gap: 0.75rem;
          margin-top: 0.55rem;
          flex-wrap: wrap;
        }

        .social-icons a {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--surface-subtle);
          border: 1px solid var(--glass-border);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.28s ease, background 0.28s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .social-icons a:hover {
          transform: translateY(-4px) scale(1.06);
          border-color: var(--primary);
          background: var(--surface-subtle-hover);
        }

        .contact-form-wrapper {
          padding: 2.5rem !important;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }

        .form-group {
          margin-bottom: 1.25rem;
        }

        .form-group label {
          display: block;
          font-size: 0.88rem;
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: 0.45rem;
        }

        .submit-btn-wrap {
          width: 100%;
        }

        .submit-btn {
          width: 100%;
          height: 52px;
          font-size: 1.02rem;
        }

        .success-message {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 280px;
          gap: 1.25rem;
        }

        .success-message p {
          color: var(--text-muted);
        }

        .error-text {
          color: #ef4444;
          font-size: 0.9rem;
          margin-top: 1rem;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        @media (max-width: 992px) {
          .contact-grid {
            grid-template-columns: 1fr;
          }

          .contact-form-wrapper {
            padding: 1.85rem !important;
          }
        }

        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .contact-info-card {
            align-items: flex-start;
            gap: 1rem;
          }
        }
      `}</style>
    </section>
  );
};

export default Contact;
