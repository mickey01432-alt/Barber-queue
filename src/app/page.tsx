'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  Scissors, MapPin, Clock, Users, ArrowRight, Sparkles,
  Zap, Shield, Smartphone, QrCode, Bell, ChevronRight, Menu, X
} from 'lucide-react';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({ shops: 0, customers: 0, bookings: 0 });

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedStats({
        shops: Math.round(150 * eased),
        customers: Math.round(12000 * eased),
        bookings: Math.round(45000 * eased),
      });
      if (step >= steps) clearInterval(timer);
    }, interval);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <div className="header-logo-icon">
            <Scissors size={20} />
          </div>
          <span>Mera <span className="text-gradient">Number</span></span>
        </div>

        <nav className="header-nav">
          <a href="#features" className="header-nav-link">Features</a>
          <a href="#how-it-works" className="header-nav-link">How It Works</a>
          <a href="#for-shops" className="header-nav-link">For Shops</a>
          <Link href="/login" className="btn btn-ghost btn-sm">Log In</Link>
          <Link href="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </nav>

        <button 
          className="btn btn-ghost btn-icon mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu animate-fadeIn">
          <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
          <a href="#for-shops" onClick={() => setMobileMenuOpen(false)}>For Shops</a>
          <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
          <Link href="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
            Get Started
          </Link>
        </div>
      )}

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg-orbs">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
          <div className="orb orb-3"></div>
        </div>

        <div className="hero-content animate-fadeInUp">
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>The Just-in-Time Barber Platform</span>
          </div>

          <h1 className="hero-title">
            Know Your Wait.<br />
            <span className="text-gradient">Arrive on Time.</span>
          </h1>

          <p className="hero-subtitle">
            Discover nearby barber shops, choose your barber, join the live queue remotely,
            and get notified when it&apos;s time to leave. No more wasted waiting.
          </p>

          <div className="hero-cta">
            <Link href="/register" className="btn btn-primary btn-xl">
              <MapPin size={20} />
              Find Barbers Near Me
            </Link>
            <Link href="/register?role=shop_owner" className="btn btn-outline btn-xl">
              Register Your Shop
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="hero-stats stagger-children">
            <div className="hero-stat">
              <div className="hero-stat-value text-gradient">{animatedStats.shops}+</div>
              <div className="hero-stat-label">Partner Shops</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value text-gradient">{animatedStats.customers.toLocaleString()}+</div>
              <div className="hero-stat-label">Happy Customers</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value text-gradient">{animatedStats.bookings.toLocaleString()}+</div>
              <div className="hero-stat-label">Bookings Made</div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Demo Card */}
      <section className="section" style={{ marginTop: '-80px', position: 'relative', zIndex: 2 }}>
        <div className="container">
          <div className="demo-card card animate-fadeInUp">
            <div className="demo-card-grid">
              <div className="demo-queue-card">
                <div className="demo-label">
                  <span className="status-dot status-dot-online status-dot-pulse"></span>
                  Live Queue Preview
                </div>
                <div className="demo-shop-name">Royal Cuts Salon</div>
                <div className="demo-queue-items">
                  <div className="demo-queue-item demo-serving">
                    <div className="queue-position queue-position-serving">01</div>
                    <div>
                      <div className="demo-queue-customer">Arjun P.</div>
                      <div className="demo-queue-service">Haircut + Beard • Rajesh</div>
                    </div>
                    <span className="badge badge-success">Serving</span>
                  </div>
                  <div className="demo-queue-item">
                    <div className="queue-position queue-position-active">02</div>
                    <div>
                      <div className="demo-queue-customer">Rohit V.</div>
                      <div className="demo-queue-service">Haircut • Rajesh</div>
                    </div>
                    <span className="badge badge-warning">~15 min</span>
                  </div>
                  <div className="demo-queue-item">
                    <div className="queue-position queue-position-waiting">03</div>
                    <div>
                      <div className="demo-queue-customer">Suresh G.</div>
                      <div className="demo-queue-service">Haircut + Beard • Rajesh</div>
                    </div>
                    <span className="badge badge-info">~35 min</span>
                  </div>
                </div>
              </div>

              <div className="demo-eta-card">
                <div className="demo-label">Your Estimated Wait</div>
                <div className="eta-display text-gradient">
                  ~32<span className="eta-unit">min</span>
                </div>
                <div className="demo-eta-details">
                  <div className="demo-eta-row">
                    <Users size={16} />
                    <span>3 customers ahead</span>
                  </div>
                  <div className="demo-eta-row">
                    <Scissors size={16} />
                    <span>Barber: Rajesh Kumar</span>
                  </div>
                  <div className="demo-eta-row">
                    <Clock size={16} />
                    <span>Service: Haircut + Beard</span>
                  </div>
                </div>
                <div className="demo-departure">
                  <Zap size={16} />
                  <span>Leave in ~20 minutes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Everything You Need,<br />
              <span className="text-gradient">Right at Your Fingertips</span>
            </h2>
            <p className="section-subtitle">
              From discovery to checkout — a complete barber experience.
            </p>
          </div>

          <div className="features-grid stagger-children">
            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(109, 8, 8, 0.22)' }}>
                <MapPin size={24} color="var(--primary-light)" />
              </div>
              <h3 className="feature-title">Discover Nearby Shops</h3>
              <p className="feature-description">
                Find barber shops around you with ratings, pricing, distance, and real-time availability.
              </p>
            </div>

            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(117, 125, 111, 0.2)' }}>
                <Clock size={24} color="var(--secondary-light)" />
              </div>
              <h3 className="feature-title">Live Queue & ETA</h3>
              <p className="feature-description">
                See your exact position and real-time estimated wait based on actual service durations.
              </p>
            </div>

            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(253, 203, 110, 0.15)' }}>
                <Zap size={24} color="var(--warning)" />
              </div>
              <h3 className="feature-title">Just-in-Time Arrival</h3>
              <p className="feature-description">
                Get departure alerts combining queue ETA with your travel time. Arrive perfectly on time.
              </p>
            </div>

            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(0, 184, 148, 0.15)' }}>
                <Scissors size={24} color="var(--success)" />
              </div>
              <h3 className="feature-title">Choose Your Barber</h3>
              <p className="feature-description">
                Pick your preferred barber by rating, specialty, and availability. One-tap rebooking for your regular.
              </p>
            </div>

            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(116, 185, 255, 0.15)' }}>
                <QrCode size={24} color="var(--info)" />
              </div>
              <h3 className="feature-title">QR Code Booking</h3>
              <p className="feature-description">
                Scan the shop&apos;s QR code to join the queue instantly — no app installation needed.
              </p>
            </div>

            <div className="feature-card card card-interactive">
              <div className="feature-icon" style={{ background: 'rgba(255, 118, 117, 0.15)' }}>
                <Bell size={24} color="var(--danger)" />
              </div>
              <h3 className="feature-title">WhatsApp Notifications</h3>
              <p className="feature-description">
                Get booking confirmations, queue updates, and turn alerts directly on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-dark" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              Book in <span className="text-gradient-secondary">4 Simple Steps</span>
            </h2>
          </div>

          <div className="steps-grid stagger-children">
            <div className="step-card">
              <div className="step-number">01</div>
              <h4 className="step-title">Discover</h4>
              <p className="step-description">
                Open the app and find nearby barber shops sorted by distance, rating, and live wait times.
              </p>
            </div>
            <div className="step-connector"><ChevronRight size={24} /></div>

            <div className="step-card">
              <div className="step-number">02</div>
              <h4 className="step-title">Select</h4>
              <p className="step-description">
                Choose your shop, pick a barber, and select your service — haircut, beard, styling, or combo.
              </p>
            </div>
            <div className="step-connector"><ChevronRight size={24} /></div>

            <div className="step-card">
              <div className="step-number">03</div>
              <h4 className="step-title">Book or Queue</h4>
              <p className="step-description">
                Schedule an appointment for later or join the live queue now. Get your token instantly.
              </p>
            </div>
            <div className="step-connector"><ChevronRight size={24} /></div>

            <div className="step-card">
              <div className="step-number">04</div>
              <h4 className="step-title">Arrive & Enjoy</h4>
              <p className="step-description">
                Track your queue in real-time. We&apos;ll tell you exactly when to leave. Zero wasted waiting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Shops */}
      <section className="section" id="for-shops">
        <div className="container">
          <div className="for-shops-layout">
            <div className="for-shops-content">
              <div className="hero-badge" style={{ marginBottom: 'var(--space-4)' }}>
                <Shield size={14} />
                <span>For Shop Owners</span>
              </div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                Manage Your Shop<br />
                <span className="text-gradient">Like a Pro</span>
              </h2>
              <p style={{ marginBottom: 'var(--space-8)' }}>
                Get a powerful dashboard to manage barbers, services, appointments, and queue — 
                all in one place. Support walk-ins and online bookings in a unified system.
              </p>
              <ul className="for-shops-features">
                <li className="for-shops-feature">
                  <div className="for-shops-check">✓</div>
                  <span>Unified queue for online + walk-in customers</span>
                </li>
                <li className="for-shops-feature">
                  <div className="for-shops-check">✓</div>
                  <span>Barber break & leave management</span>
                </li>
                <li className="for-shops-feature">
                  <div className="for-shops-check">✓</div>
                  <span>Real-time earnings & analytics dashboard</span>
                </li>
                <li className="for-shops-feature">
                  <div className="for-shops-check">✓</div>
                  <span>QR code for instant customer onboarding</span>
                </li>
                <li className="for-shops-feature">
                  <div className="for-shops-check">✓</div>
                  <span>Automatic WhatsApp notifications to customers</span>
                </li>
              </ul>
              <Link href="/register?role=shop_owner" className="btn btn-secondary btn-lg" style={{ marginTop: 'var(--space-6)' }}>
                Register Your Shop
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="for-shops-preview">
              <div className="card dashboard-preview">
                <div className="dashboard-preview-header">
                  <h5>Today&apos;s Dashboard</h5>
                  <span className="badge badge-live">
                    <span className="status-dot status-dot-online status-dot-pulse"></span>
                    Live
                  </span>
                </div>
                <div className="dashboard-preview-stats">
                  <div className="card card-solid stat-card">
                    <div className="stat-value text-gradient">47</div>
                    <div className="stat-label">Total Customers</div>
                  </div>
                  <div className="card card-solid stat-card">
                    <div className="stat-value" style={{ color: 'var(--success)' }}>38</div>
                    <div className="stat-label">Completed</div>
                  </div>
                  <div className="card card-solid stat-card">
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>6</div>
                    <div className="stat-label">Pending</div>
                  </div>
                  <div className="card card-solid stat-card">
                    <div className="stat-value" style={{ color: 'var(--secondary)' }}>₹7,640</div>
                    <div className="stat-label">Revenue</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-card">
            <h2 className="cta-title">Ready to Skip the Wait?</h2>
            <p className="cta-subtitle">
              Join thousands of customers who no longer waste time waiting at barber shops.
            </p>
            <div className="hero-cta">
              <Link href="/register" className="btn btn-primary btn-xl">
                <Smartphone size={20} />
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="header-logo">
                <div className="header-logo-icon">
                  <Scissors size={20} />
                </div>
                <span>Mera <span className="text-gradient">Number</span></span>
              </div>
              <p className="footer-description">
                The Just-in-Time Barber Platform. Know your wait, arrive on time.
              </p>
            </div>
            <div className="footer-links">
              <h6 className="footer-heading">Product</h6>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#for-shops">For Shops</a>
            </div>
            <div className="footer-links">
              <h6 className="footer-heading">Company</h6>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/contact#support">Support</Link>
            </div>
            <div className="footer-links">
              <h6 className="footer-heading">Legal</h6>
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms of Service</Link>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 Mera Number. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .landing-page {
          overflow-x: hidden;
        }

        .mobile-menu-btn {
          display: none;
        }

        .mobile-menu {
          display: none;
          position: fixed;
          top: var(--header-height);
          left: 0;
          right: 0;
          bottom: 0;
          background: var(--bg-base);
          z-index: 199;
          padding: var(--space-8);
          flex-direction: column;
          gap: var(--space-4);
        }

        .mobile-menu a {
          font-size: var(--text-lg);
          color: var(--text-secondary);
          padding: var(--space-3) 0;
          border-bottom: 1px solid var(--border-light);
        }

        @media (max-width: 768px) {
          .mobile-menu-btn { display: flex; }
          .mobile-menu { display: flex; }
        }

        /* Hero */
        .hero-bg-orbs {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
        }

        .orb-1 {
          width: 600px;
          height: 600px;
          background: rgba(109, 8, 8, 0.35);
          top: -200px;
          left: -100px;
          animation: float 15s ease-in-out infinite;
        }

        .orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(117, 125, 111, 0.25);
          top: 100px;
          right: -100px;
          animation: float 20s ease-in-out infinite reverse;
        }

        .orb-3 {
          width: 300px;
          height: 300px;
          background: rgba(238, 234, 215, 0.12);
          bottom: -100px;
          left: 30%;
          animation: float 18s ease-in-out infinite;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          background: rgba(109, 8, 8, 0.25);
          border: 1px solid rgba(109, 8, 8, 0.45);
          border-radius: var(--radius-full);
          padding: var(--space-2) var(--space-5);
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--accent-beige);
          margin-bottom: var(--space-6);
        }

        .hero-stat {
          text-align: center;
        }

        /* Sections */
        .section {
          padding: var(--space-24) 0;
        }

        .section-dark {
          background: var(--bg-surface);
        }

        .container {
          max-width: var(--max-width);
          margin: 0 auto;
          padding: 0 var(--space-6);
        }

        .section-header {
          text-align: center;
          margin-bottom: var(--space-16);
        }

        .section-title {
          font-size: var(--text-4xl);
          font-weight: 800;
          margin-bottom: var(--space-4);
          letter-spacing: -0.03em;
        }

        .section-subtitle {
          font-size: var(--text-lg);
          color: var(--text-muted);
          max-width: 600px;
          margin: 0 auto;
        }

        /* Demo Card */
        .demo-card {
          max-width: 900px;
          margin: 0 auto;
          padding: var(--space-8);
        }

        .demo-card-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: var(--space-8);
        }

        .demo-label {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: var(--space-3);
        }

        .demo-shop-name {
          font-size: var(--text-xl);
          font-weight: 700;
          margin-bottom: var(--space-6);
        }

        .demo-queue-items {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .demo-queue-item {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-3);
          border-radius: var(--radius-md);
          background: rgba(255, 255, 255, 0.03);
        }

        .demo-serving {
          background: rgba(117, 125, 111, 0.18);
          border: 1px solid rgba(117, 125, 111, 0.35);
        }

        .demo-queue-customer {
          font-weight: 600;
          font-size: var(--text-sm);
        }

        .demo-queue-service {
          font-size: var(--text-xs);
          color: var(--text-muted);
        }

        .demo-eta-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .demo-eta-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-top: var(--space-6);
          width: 100%;
        }

        .demo-eta-row {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }

        .demo-departure {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: var(--space-6);
          padding: var(--space-3) var(--space-5);
          background: rgba(253, 203, 110, 0.1);
          border: 1px solid rgba(253, 203, 110, 0.3);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--warning);
        }

        /* Features Grid */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-6);
        }

        .feature-card {
          padding: var(--space-8);
        }

        .feature-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: var(--space-5);
        }

        .feature-title {
          font-size: var(--text-lg);
          font-weight: 700;
          margin-bottom: var(--space-2);
        }

        .feature-description {
          font-size: var(--text-sm);
          color: var(--text-muted);
          line-height: var(--leading-relaxed);
        }

        /* Steps */
        .steps-grid {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: var(--space-4);
        }

        .step-card {
          text-align: center;
          padding: var(--space-6);
          flex: 1;
          max-width: 240px;
        }

        .step-number {
          font-family: var(--font-mono);
          font-size: var(--text-4xl);
          font-weight: 800;
          background: var(--primary-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: var(--space-4);
        }

        .step-title {
          font-size: var(--text-lg);
          font-weight: 700;
          margin-bottom: var(--space-2);
        }

        .step-description {
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        .step-connector {
          display: flex;
          align-items: center;
          color: var(--text-muted);
          padding-top: var(--space-12);
        }

        /* For Shops */
        .for-shops-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-16);
          align-items: center;
        }

        .for-shops-features {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .for-shops-feature {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          font-size: var(--text-base);
          color: var(--text-secondary);
        }

        .for-shops-check {
          width: 24px;
          height: 24px;
          background: var(--success-bg);
          color: var(--success);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-xs);
          font-weight: 700;
          flex-shrink: 0;
        }

        .dashboard-preview {
          padding: var(--space-6);
        }

        .dashboard-preview-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-6);
        }

        .dashboard-preview-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-4);
        }

        /* CTA */
        .cta-section {
          padding: var(--space-16) 0;
        }

        .cta-card {
          text-align: center;
          padding: var(--space-16) var(--space-8);
          background: var(--glass-bg);
          backdrop-filter: var(--glass-blur);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-2xl);
          position: relative;
          overflow: hidden;
        }

        .cta-card::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(109, 8, 8, 0.3), transparent 70%);
        }

        .cta-title {
          font-size: var(--text-4xl);
          font-weight: 800;
          margin-bottom: var(--space-4);
          position: relative;
        }

        .cta-subtitle {
          font-size: var(--text-lg);
          color: var(--text-muted);
          margin-bottom: var(--space-8);
          position: relative;
        }

        /* Footer */
        .footer {
          border-top: 1px solid var(--border-light);
          padding: var(--space-16) 0 var(--space-8);
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: var(--space-8);
          margin-bottom: var(--space-12);
        }

        .footer-description {
          margin-top: var(--space-4);
          font-size: var(--text-sm);
          color: var(--text-muted);
          max-width: 300px;
        }

        .footer-heading {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: var(--space-4);
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .footer-links a {
          font-size: var(--text-sm);
          color: var(--text-muted);
          transition: color var(--transition-fast);
        }

        .footer-links a:hover {
          color: var(--text-primary);
        }

        .footer-bottom {
          border-top: 1px solid var(--border-light);
          padding-top: var(--space-6);
          text-align: center;
        }

        .footer-bottom p {
          font-size: var(--text-sm);
          color: var(--text-muted);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .features-grid { grid-template-columns: repeat(2, 1fr); }
          .for-shops-layout { grid-template-columns: 1fr; }
          .footer-grid { grid-template-columns: 1fr 1fr; gap: var(--space-8); }
        }

        @media (max-width: 768px) {
          .demo-card-grid { grid-template-columns: 1fr; }
          .features-grid { grid-template-columns: 1fr; }
          .steps-grid { flex-direction: column; align-items: center; }
          .step-connector { transform: rotate(90deg); padding: 0; }
          .footer-grid { grid-template-columns: 1fr; }
          .section-title { font-size: var(--text-3xl); }
        }
      `}</style>
    </div>
  );
}
