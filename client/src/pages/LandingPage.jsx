import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUsers, FaMoneyBillWave, FaChartLine, FaShieldAlt } from 'react-icons/fa';
import '../styles/LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <nav className="landing-navbar">
        <div className="landing-navbar-content">
          <h1 className="landing-logo">Job Portal</h1>
          <div className="landing-nav-buttons">
            <button
              className="btn-landing btn-login"
              onClick={() => navigate('/login')}
            >
              Login
            </button>
            <button
              className="btn-landing btn-signup"
              onClick={() => navigate('/register')}
            >
              Sign Up
            </button>
          </div>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Find Your Dream Job.<br />
            Build Your Career.
          </h1>
          <p className="hero-subtitle">
            The easiest way to find jobs and manage your campus placements.
            Track applications, upload resumes, and connect with top companies.
          </p>
          <div className="hero-buttons">
            <button
              className="btn-hero btn-primary-hero"
              onClick={() => navigate('/register')}
            >
              Get Started Free
            </button>
            <button
              className="btn-hero btn-secondary-hero"
              onClick={() => navigate('/login')}
            >
              Sign In
            </button>
          </div>
        </div>
        <div className="hero-image">
          <img 
            src="/assets/img.avif" 
            alt="Career Success" 
            className="hero-img"
          />
        </div>
      </section>

      <section className="landing-features">
        <h2 className="features-title">Why Choose Our Job Portal?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <FaUsers />
            </div>
            <h3>Manage Profile</h3>
            <p>
              Create and manage your complete academic profile with ease.
              Upload multiple resumes and keep track of your applications.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FaMoneyBillWave />
            </div>
            <h3>Find Jobs</h3>
            <p>
              Browse through hundreds of job opportunities from top companies.
              Filter by your eligibility and preferences.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FaChartLine />
            </div>
            <h3>Track Applications</h3>
            <p>
              Keep track of all your job applications in one place. Get real-time
              updates on your application status.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <FaShieldAlt />
            </div>
            <h3>Secure & Private</h3>
            <p>
              Your data is encrypted and secure. We respect your privacy and
              protect your personal information.
            </p>
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <h2>Ready to Get Started?</h2>
        <p>Join thousands of students managing their placements with ease.</p>
        <button
          className="btn-cta"
          onClick={() => navigate('/register')}
        >
          Create Free Account
        </button>
      </section>

      <footer className="landing-footer">
        <p>&copy; 2025 Job Portal. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;