import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import {
  X,
  Menu,
  ArrowRight,
  Mail,
  Phone,
  Clock,
  Send,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  ShieldCheck,
  CalendarCheck
} from 'lucide-react';

// IMPORT YOUR LOCAL PROJECT ASSETS
import medimg from '../assets/medilogo2.jpg';
import supportRepImg from '../assets/conhero.jpg';
import contactHeartImg from '../assets/coheart.jpg';

const API_BASE_URL = import.meta.env.PROD
  ? 'https://meditrack-4eos.onrender.com'
  : 'http://localhost:5000';

export default function Contact() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setIsSent(false);
    setSuccessMessage('');
    setErrorMessage('');
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Please select a subject.';
    if (!formData.message.trim()) newErrors.message = 'Message cannot be empty.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || isSent) return;

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSuccessMessage('');
      setErrorMessage('');
      return;
    }

    setErrors({});
    setSuccessMessage('');
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const { data: storedSession } = await supabase.auth.getSession();

      if (sessionError) {
      throw sessionError;
   }
  
       console.log('Contact session details:', {
       sessionExists: Boolean(storedSession.session),
       userExists: Boolean(storedSession.session?.user),
       accessTokenExists: Boolean(storedSession.session?.access_token),
       currentDomain: window.location.hostname
     });

      const response = await fetch(
        `${API_BASE_URL}/api/contact-enquiries`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session?.access_token
              ? { Authorization: `Bearer ${session.access_token}` }
              : {})
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to send your message.');
      }

      setSuccessMessage(
        result.message || 'Thank you! Your message has been sent successfully.'
      );
      setIsSent(true);

      setFormData({
        fullName: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch (error) {
      console.error('Contact form submission error:', error);

      setErrorMessage(
        error.message || 'Something went wrong. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqs = [
    {
      q: '1. How do I create a MediTrack account?',
      a: 'Visit the website, click Get Started, and complete the registration form with the required personal details to create your account.'
    },
    {
      q: '2. How do I book an appointment?',
      a: 'Log in to your MediTrack account, browse available healthcare providers, select a suitable date and time, and submit your appointment request.'
    },
    {
      q: '3. How can I check my appointment status?',
      a: 'Log in to your account and visit the appointments section to view your booking details and current appointment status.'
    },
    {
      q: '4. Can I manage my appointments online?',
      a: 'Yes. MediTrack allows users to view their appointment details and manage their bookings through their dashboard, according to the available application features.'
    },
    {
      q: '5. What should I do if I experience a problem?',
      a: 'You can contact the MediTrack support team through the Contact form or the official support email for assistance.'
    }
  ];

  return (
    <div className="contact-page-wrapper">
      {/* NAVBAR */}
      <header className="navbar">
        <div className="nav-brand">
          <Link to="/">
            <img src={medimg} alt="MediTrack Logo" />
          </Link>
        </div>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/contact" className="active">Contact</Link>
        </nav>

        <div className="nav-auth">
          <Link to="/get-started" className="btn-get-started desktop-only-btn">
            Get Started <ArrowRight size={16} />
          </Link>
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* MOBILE DROPDOWN */}
      {menuOpen && (
        <div className="mobile-dropdown-menu">
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
          <Link to="/how-it-works" onClick={() => setMenuOpen(false)}>How It Works</Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="contact-hero">
        <div className="hero-container">
          <div className="hero-text-content">
            <span className="badge-pill">Contact Us</span>
            <h1 className="hero-title">We'd Love to Hear From You.</h1>
            <p className="hero-desc">
              Have questions, feedback, or need support? Our team is here to help.
            </p>
            <a href="#contact-form-section" className="btn-primary-pill">
              <Send size={16} /> Contact Us
            </a>
          </div>

          <div className="hero-image-wrapper">
            <img
              src={supportRepImg}
              alt="Customer support representative"
              className="hero-photo"
            />
          </div>
        </div>
      </section>

      {/* INFO CARDS */}
      <section className="info-cards-section">
        <div className="section-container">
          <div className="info-cards-grid">
            <div className="info-card">
              <div className="info-icon-circle">
                <Mail size={22} className="teal-icon" />
              </div>
              <div className="info-card-content">
                <h3>Email Support</h3>
                <p>Get help via email for any questions or enquiries.</p>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon-circle">
                <Phone size={22} className="teal-icon" />
              </div>
              <div className="info-card-content">
                <h3>Phone Support</h3>
                <p>Speak with our support team for immediate assistance.</p>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon-circle">
                <Clock size={22} className="teal-icon" />
              </div>
              <div className="info-card-content">
                <h3>Support Availability</h3>
                <p>Monday – Friday<br />9:00 AM – 6:00 PM (WAT)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section className="contact-form-section" id="contact-form-section">
        <div className="section-container">
          <div className="form-card-wrapper">
            <div className="form-box">
              <div className="form-box-header">
                <span className="section-accent-line"></span>
                <h2 className="section-heading">Send Us a Message</h2>
              </div>
              <p className="form-subtext">Fill out the form below and we'll get back to you as soon as possible.</p>

              {successMessage && <div className="success-alert">{successMessage}</div>}
              {errorMessage && <div className="error-alert" role="alert">{errorMessage}</div>}

              <form onSubmit={handleSubmit} className="contact-form" noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name <span className="required-star">*</span></label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleInputChange}
                    />
                    {errors.fullName && <span className="error-text">{errors.fullName}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address <span className="required-star">*</span></label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                    {errors.email && <span className="error-text">{errors.email}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="subject">Subject <span className="required-star">*</span></label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                  >
                    <option value="">Select a subject</option>
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Technical Support">Technical Support</option>
                    <option value="Appointment Booking Help">Appointment Booking Help</option>
                    <option value="Feedback">Feedback</option>
                  </select>
                  {errors.subject && <span className="error-text">{errors.subject}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="message">Message <span className="required-star">*</span></label>
                  <textarea
                    id="message"
                    name="message"
                    rows="4"
                    placeholder="Type your message here..."
                    value={formData.message}
                    onChange={handleInputChange}
                  ></textarea>
                  {errors.message && <span className="error-text">{errors.message}</span>}
                </div>

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isSubmitting || isSent}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="button-spinner" aria-hidden="true" />
                      Sending...
                    </>
                  ) : isSent ? (
                    <>
                      <CheckCircle2 size={16} />
                      Message Sent
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* BACKGROUND IMAGE PANEL BESIDE CONTACT FORM */}
            <div
              className="form-bg-panel"
              style={{ backgroundImage: `url(${contactHeartImg})` }}
              role="img"
              aria-label="Stethoscope and heart visual"
            >
              <div className="form-panel-overlay"></div>
              <div className="form-panel-content">
                <h3>Dedicated Patient Care Support</h3>
                <p>
                  Reach out whenever you need guidance with reminders, account access, or appointment tracking.
                </p>
                <div className="form-panel-highlights">
                  <div className="panel-highlight-item">
                    <span className="panel-highlight-icon">
                      <CalendarCheck size={17} />
                    </span>
                    <span>Clear Appointment Guidance</span>
                  </div>
                  <div className="panel-highlight-item">
                    <span className="panel-highlight-icon">
                      <ShieldCheck size={17} />
                    </span>
                    <span>Confidential Enquiry Handling</span>
                  </div>
                  <div className="panel-highlight-item">
                    <span className="panel-highlight-icon">
                      <HeartHandshake size={17} />
                    </span>
                    <span>Responsive Healthcare Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="faq-section">
        <div className="section-container">
          <div className="faq-header-wrapper">
            <h2 className="section-heading">Frequently Asked Questions</h2>
          </div>
          <p className="faq-subtext">Find quick answers to common questions.</p>

          <div className="faq-accordion-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className={`faq-item ${isOpen ? 'active' : ''}`}>
                  <button
                    className="faq-question-btn"
                    onClick={() => toggleFaq(index)}
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp size={20} className="teal-icon" /> : <ChevronDown size={20} className="teal-icon" />}
                  </button>
                  {isOpen && (
                    <div className="faq-answer-panel">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ADDITIONAL HELP */}
      <section className="additional-help-section">
        <div className="section-container">
          <div className="help-banner-card">
            <div className="help-banner-text">
              <h2>Need More Help?</h2>
              <p>Our support team is here to assist you.</p>
            </div>
            <Link to="/get-started" className="btn-help-cta">
              Get Started <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer-light" id="contact">
        <div className="footer-container">
          <div className="footer-left">
            <img src={medimg} alt="MediTrack Logo" className="footer-logo-img" />
            <div className="footer-divider"></div>
            <div className="footer-socials">
              <a href="#facebook" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
              <a href="#twitter" aria-label="X"><X size={18} /></a>
              <a href="#instagram" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="#youtube" aria-label="YouTube">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-right">
            <p>&copy; 2026 MediTrack. All rights reserved.</p>
            <p className="footer-credit">Built with <span className="heart-icon">❤️</span> for better healthcare.</p>
          </div>
        </div>
      </footer>

      {/* STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600;6..72,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .contact-page-wrapper {
          width: 100%;
          min-height: 100vh;
          background: #FFFFFF;
          color: #0F2926;
        }

        .navbar {
          width: 100%;
          padding: 18px 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #FFFFFF;
          border-bottom: 1px solid #EAF2F1;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .nav-brand img {
          width: 150px;
          height: auto;
          display: block;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 32px;
        }

        .nav-links a {
          text-decoration: none;
          color: #4A6360;
          font-size: 15px;
          font-weight: 500;
        }

        .nav-links a.active {
          color: #087F6E;
          font-weight: 600;
          border-bottom: 2px solid #087F6E;
          padding-bottom: 4px;
        }

        .nav-auth {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .btn-get-started {
          background: #087F6E;
          color: #FFFFFF;
          text-decoration: none;
          padding: 10px 22px;
          border-radius: 24px;
          font-weight: 600;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          color: #0F2926;
        }

        .mobile-dropdown-menu {
          display: none;
          flex-direction: column;
          background: #FFFFFF;
          padding: 20px 7%;
          border-bottom: 1px solid #E2E8F0;
          gap: 16px;
          position: sticky;
          top: 75px;
          z-index: 99;
          text-align: center;
        }

        .mobile-dropdown-menu a {
          text-decoration: none;
          color: #4A6360;
          font-size: 16px;
        }

        .section-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .badge-pill {
          display: inline-block;
          background: #DDF3EE;
          color: #087F6E;
          font-size: 12px;
          font-weight: 700;
          padding: 6px 16px;
          border-radius: 20px;
          margin-bottom: 16px;
          text-transform: uppercase;
        }

        .teal-icon {
          color: #087F6E;
        }

        /* HERO - Full-height clean visual framing */
        .contact-hero {
          width: 100%;
          background: #F4FAF9;
          padding: 0;
        }

        .hero-container {
          max-width: 100%;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          align-items: stretch;
          gap: 0;
        }

        .hero-text-content {
          padding: 72px 6% 72px 10%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
        }

        .hero-title {
          font-family: 'Newsreader', Georgia, serif;
          font-size: clamp(38px, 4.4vw, 56px);
          font-weight: 600;
          color: #0F2926;
          line-height: 1.1;
          margin-bottom: 18px;
          letter-spacing: -0.025em;
        }

        .hero-desc {
          font-size: 16px;
          line-height: 1.65;
          color: #4A6360;
          margin-bottom: 28px;
          max-width: 460px;
        }

        .btn-primary-pill {
          background: #087F6E;
          color: #FFFFFF;
          text-decoration: none;
          padding: 12px 26px;
          border-radius: 30px;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .hero-image-wrapper {
          width: 100%;
          height: 100%;
          min-height: 460px;
          overflow: hidden;
        }

        .hero-photo {
          width: 100%;
          height: 100%;
          min-height: 460px;
          object-fit: cover;
          object-position: center top;
          display: block;
          border-radius: 0;
        }

        /* INFO CARDS */
        .info-cards-section {
          padding: 56px 7% 40px 7%;
          background: #FFFFFF;
        }

        .info-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }

        .info-card {
          background: #F4FAF9;
          border: 1px solid #E1F0EE;
          border-radius: 16px;
          padding: 24px;
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .info-icon-circle {
          width: 48px;
          height: 48px;
          background: #FFFFFF;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .info-card-content h3 {
          font-family: 'Newsreader', Georgia, serif;
          font-size: 20px;
          font-weight: 600;
          color: #0F2926;
          margin-bottom: 4px;
        }

        .info-card-content p {
          font-size: 13px;
          color: #4A6360;
          line-height: 1.5;
        }

        /* FORM SECTION */
        .contact-form-section {
          padding: 40px 7% 80px 7%;
          background: #FFFFFF;
        }

        .form-card-wrapper {
          background: #FFFFFF;
          border: 1px solid #E1F0EE;
          border-radius: 24px;
          box-shadow: 0 18px 40px rgba(8, 127, 110, 0.08);
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          align-items: stretch;
          overflow: hidden;
        }

        .form-box {
          padding: 36px 40px;
        }

        .form-box-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .section-accent-line {
          width: 4px;
          height: 24px;
          background: #087F6E;
          border-radius: 2px;
        }

        .section-heading {
          font-family: 'Newsreader', Georgia, serif;
          font-size: clamp(28px, 3vw, 38px);
          font-weight: 600;
          color: #0F2926;
          line-height: 1.15;
          letter-spacing: -0.02em;
        }

        .form-subtext {
          font-size: 14px;
          color: #4A6360;
          margin-bottom: 24px;
        }

        .success-alert {
          background: #EEF8F6;
          border: 1px solid #087F6E;
          color: #087F6E;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .error-alert {
          background: #FEF2F2;
          border: 1px solid #DC2626;
          color: #B91C1C;
          padding: 12px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-group label {
          font-size: 13px;
          font-weight: 700;
          color: #0F2926;
        }

        .required-star {
          color: #E53E3E;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #CBD5E1;
          border-radius: 10px;
          font-size: 14px;
          color: #0F2926;
          background: #FFFFFF;
          outline: none;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: #087F6E;
        }

        .error-text {
          font-size: 12px;
          color: #E53E3E;
        }

        .btn-submit {
          background: #087F6E;
          color: #FFFFFF;
          border: none;
          padding: 14px 28px;
          border-radius: 30px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-submit:disabled {
          opacity: 0.75;
          cursor: not-allowed;
        }

        .button-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.4);
          border-top-color: #FFFFFF;
          border-radius: 50%;
          animation: button-spin 0.7s linear infinite;
        }

        @keyframes button-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* BACKGROUND IMAGE PANEL BESIDE CONTACT FORM */
        .form-bg-panel {
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          padding: 36px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          position: relative;
          min-height: 440px;
        }

        .form-panel-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(8, 127, 110, 0.85) 0%, rgba(15, 41, 38, 0.9) 100%);
          z-index: 1;
        }

        .form-panel-content {
          position: relative;
          z-index: 2;
          color: #FFFFFF;
        }

        .form-panel-content h3 {
          font-family: 'Newsreader', Georgia, serif;
          font-size: clamp(24px, 2.5vw, 32px);
          font-weight: 600;
          line-height: 1.15;
          margin-bottom: 10px;
          color: #FFFFFF;
        }

        .form-panel-content p {
          font-size: 14px;
          line-height: 1.6;
          color: #E2E8F0;
          margin-bottom: 24px;
          max-width: 380px;
        }

        .form-panel-highlights {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .panel-highlight-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13.5px;
          font-weight: 600;
          color: #FFFFFF;
        }

        .panel-highlight-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #FFFFFF;
          color: #087F6E;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
        }

        /* FAQ */
        .faq-section {
          padding: 80px 7%;
          background: #F4FAF9;
          text-align: center;
        }

        .faq-subtext {
          font-size: 15px;
          color: #4A6360;
          margin: 8px 0 40px 0;
        }

        .faq-accordion-list {
          max-width: 850px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
          text-align: left;
        }

        .faq-item {
          background: #FFFFFF;
          border: 1px solid #DDF3EE;
          border-radius: 12px;
          overflow: hidden;
        }

        .faq-question-btn {
          width: 100%;
          background: none;
          border: none;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 15px;
          font-weight: 700;
          color: #0F2926;
          cursor: pointer;
        }

        .faq-answer-panel {
          padding: 0 20px 18px 20px;
          font-size: 14px;
          line-height: 1.6;
          color: #4A6360;
          border-top: 1px solid #EAF2F1;
          padding-top: 12px;
        }

        /* ADDITIONAL HELP BANNER */
        .additional-help-section {
          padding: 60px 7%;
          background: #FFFFFF;
        }

        .help-banner-card {
          max-width: 1200px;
          margin: 0 auto;
          background: #087F6E;
          border-radius: 24px;
          padding: 32px 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .help-banner-text h2 {
          font-family: 'Newsreader', Georgia, serif;
          font-size: 30px;
          font-weight: 600;
          color: #FFFFFF;
          margin-bottom: 4px;
        }

        .help-banner-text p {
          font-size: 14px;
          color: #E1F0EE;
        }

        .btn-help-cta {
          background: #FFFFFF;
          color: #087F6E;
          text-decoration: none;
          padding: 12px 26px;
          border-radius: 25px;
          font-weight: 700;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }

        /* LIGHT GRADIENT FOOTER */
        .footer-light {
          width: 100%;
          background: linear-gradient(180deg, #FFFFFF 0%, #D8F3EE 100%);
          padding: 30px 7%;
        }

        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .footer-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .footer-logo-img {
          width: 130px;
          height: auto;
          display: block;
        }

        .footer-divider {
          width: 1px;
          height: 24px;
          background: #CBD5E1;
        }

        .footer-socials {
          display: flex;
          gap: 12px;
        }

        .footer-socials a {
          color: #0F2926;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .footer-right {
          text-align: right;
          font-size: 12px;
          color: #4A6360;
          line-height: 1.5;
        }

        .heart-icon {
          color: #FF4D4D;
        }

        /* ==================================
           DARK MODE - CONTACT PAGE
        ================================== */

        html[data-theme="dark"] .contact-page-wrapper {
          background: #102222;
          color: #E2E8F0;
        }

        html[data-theme="dark"] .contact-page-wrapper .navbar {
          background: #172B2B;
          border-bottom-color: #294343;
        }

        html[data-theme="dark"] .contact-page-wrapper .nav-links a,
        html[data-theme="dark"] .contact-page-wrapper .mobile-dropdown-menu a {
          color: #CBD5E1;
        }

        html[data-theme="dark"] .contact-page-wrapper .nav-links a:hover,
        html[data-theme="dark"] .contact-page-wrapper .nav-links a.active {
          color: #5EEAD4;
        }

        html[data-theme="dark"] .contact-page-wrapper .mobile-menu-btn {
          color: #E2E8F0;
        }

        html[data-theme="dark"] .contact-page-wrapper .mobile-dropdown-menu {
          background: #172B2B;
          border-bottom-color: #294343;
        }

        html[data-theme="dark"] .contact-page-wrapper .btn-get-started,
        html[data-theme="dark"] .contact-page-wrapper .btn-primary-pill,
        html[data-theme="dark"] .contact-page-wrapper .btn-submit {
          background: #0D9488;
        }

        html[data-theme="dark"] .contact-page-wrapper .contact-hero {
          background: linear-gradient(110deg, #123D39, #102222);
        }

        html[data-theme="dark"] .contact-page-wrapper .info-cards-section,
        html[data-theme="dark"] .contact-page-wrapper .contact-form-section,
        html[data-theme="dark"] .contact-page-wrapper .additional-help-section {
          background: #102222;
        }

        html[data-theme="dark"] .contact-page-wrapper .form-card-wrapper {
          background: #172B2B;
          border-color: #294343;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
        }

        html[data-theme="dark"] .contact-page-wrapper .form-bg-panel {
          background-color: #123D39;
        }

        html[data-theme="dark"] .contact-page-wrapper .hero-title,
        html[data-theme="dark"] .contact-page-wrapper .section-heading,
        html[data-theme="dark"] .contact-page-wrapper .info-card-content h3,
        html[data-theme="dark"] .contact-page-wrapper .form-group label {
          color: #F1F5F9;
        }

        html[data-theme="dark"] .contact-page-wrapper .hero-desc,
        html[data-theme="dark"] .contact-page-wrapper .form-subtext,
        html[data-theme="dark"] .contact-page-wrapper .info-card-content p {
          color: #A7B8B8;
        }

        html[data-theme="dark"] .contact-page-wrapper .badge-pill {
          background: #164E45;
          color: #5EEAD4;
        }

        html[data-theme="dark"] .contact-page-wrapper .info-card {
          background: #172B2B;
          border-color: #294343;
        }

        html[data-theme="dark"] .contact-page-wrapper .info-icon-circle {
          background: #203F3B;
        }

        html[data-theme="dark"] .contact-page-wrapper .teal-icon {
          color: #5EEAD4;
        }

        html[data-theme="dark"] .contact-page-wrapper .form-group input,
        html[data-theme="dark"] .contact-page-wrapper .form-group select,
        html[data-theme="dark"] .contact-page-wrapper .form-group textarea {
          background: #203838;
          border-color: #345050;
          color: #E2E8F0;
        }

        html[data-theme="dark"] .contact-page-wrapper .form-group input::placeholder,
        html[data-theme="dark"] .contact-page-wrapper .form-group textarea::placeholder {
          color: #94A3B8;
        }

        html[data-theme="dark"] .contact-page-wrapper .form-group input:focus,
        html[data-theme="dark"] .contact-page-wrapper .form-group select:focus,
        html[data-theme="dark"] .contact-page-wrapper .form-group textarea:focus {
          background: #294343;
          border-color: #0D9488;
        }

        html[data-theme="dark"] .contact-page-wrapper .form-group select option {
          background: #172B2B;
          color: #E2E8F0;
        }

        html[data-theme="dark"] .contact-page-wrapper .success-alert {
          background: #164E45;
          border-color: #0D9488;
          color: #99F6E4;
        }

        html[data-theme="dark"] .contact-page-wrapper .faq-section {
          background: #132B2A;
        }

        html[data-theme="dark"] .contact-page-wrapper .faq-subtext {
          color: #A7B8B8;
        }

        html[data-theme="dark"] .contact-page-wrapper .faq-item {
          background: #172B2B;
          border-color: #345050;
        }

        html[data-theme="dark"] .contact-page-wrapper .faq-question-btn {
          color: #F1F5F9;
        }

        html[data-theme="dark"] .contact-page-wrapper .faq-answer-panel {
          color: #A7B8B8;
          border-top-color: #345050;
        }

        html[data-theme="dark"] .contact-page-wrapper .help-banner-card {
          background: #0F766E;
        }

        html[data-theme="dark"] .contact-page-wrapper .footer-light {
          background: linear-gradient(180deg, #172B2B 0%, #123D39 100%);
        }

        html[data-theme="dark"] .contact-page-wrapper .footer-divider {
          background: #345050;
        }

        html[data-theme="dark"] .contact-page-wrapper .footer-socials a {
          color: #CBD5E1;
        }

        html[data-theme="dark"] .contact-page-wrapper .footer-socials a:hover {
          color: #5EEAD4;
        }

        html[data-theme="dark"] .contact-page-wrapper .footer-right {
          color: #A7B8B8;
        }

        @media (max-width: 992px) {
          .nav-links { display: none; }
          .desktop-only-btn { display: none !important; }
          .mobile-menu-btn { display: block; }
          .mobile-dropdown-menu { display: flex; }

          .hero-container {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .hero-text-content {
            padding: 48px 6%;
          }

          .hero-image-wrapper,
          .hero-photo {
            min-height: 300px;
            height: 300px;
          }

          .form-card-wrapper {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .form-box {
            padding: 28px 22px;
          }

          .form-bg-panel {
            min-height: 300px;
            padding: 28px 22px;
          }

          .info-cards-grid {
            grid-template-columns: 1fr;
          }

          .help-banner-card {
            flex-direction: column;
            text-align: center;
            gap: 20px;
            padding: 24px 20px;
          }

          .footer-container {
            flex-direction: column;
            gap: 20px;
            align-items: center;
            text-align: center;
          }

          .footer-right {
            text-align: center;
          }
        }

        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}