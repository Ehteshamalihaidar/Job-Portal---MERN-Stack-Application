import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import StudentSidebar from './StudentSidebar';
import JobList from './Jobs/JobList';
import JobDetails from './Jobs/JobDetails';
import ProfileView from './Profile/ProfileView';
import ProfileEdit from './Profile/ProfileEdit';
import ResumeList from './Resume/ResumeList';
import PlacementCalendar from './Calendar/PlacementCalendar';
import PolicyView from './Policy/PolicyView';
import ApplicationList from './Applications/ApplicationList';
import AnnouncementList from './Announcements/AnnouncementList'; 
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState({
    eligibleJobs: 0,
    appliedJobs: 0,
    offers: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    fetchStats();
  }, [location.pathname]);

  const fetchStats = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      const jobsRes = await axios.get(`${API_URL}/jobs`);
      const appsRes = await axios.get(`${API_URL}/applications/my-applications`);
      
      const offers = appsRes.data.applications.filter(
        app => app.status === 'Selected' || app.status === 'Offer Extended'
      ).length;

      setStats({
        eligibleJobs: jobsRes.data.count || jobsRes.data.jobs.length || 0,
        appliedJobs: appsRes.data.count || appsRes.data.applications.length || 0,
        offers,
      });

      setRecentJobs(jobsRes.data.jobs.slice(0, 3));
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const DashboardHome = () => (
    <div className="dashboard-home">
      <div className="welcome-section">
        <h1>Welcome back, {user?.name}! 👋</h1>
        <p>Here's your placement overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-card-blue">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <h3>Eligible Jobs</h3>
            <p className="stat-number">{stats.eligibleJobs}</p>
          </div>
        </div>
        <div className="stat-card stat-card-green">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h3>Applied Jobs</h3>
            <p className="stat-number">{stats.appliedJobs}</p>
          </div>
        </div>
        <div className="stat-card stat-card-purple">
          <div className="stat-icon">🎉</div>
          <div className="stat-info">
            <h3>Offers</h3>
            <p className="stat-number">{stats.offers}</p>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-cards">
          <div className="action-card" onClick={() => navigate('/student/jobs')}>
            <div className="action-icon">💼</div>
            <h3>Browse Jobs</h3>
            <p>Find your dream job</p>
          </div>
          <div className="action-card" onClick={() => navigate('/student/resume')}>
            <div className="action-icon">📄</div>
            <h3>Manage Resume</h3>
            <p>Upload or update resume</p>
          </div>
          <div className="action-card" onClick={() => navigate('/student/profile')}>
            <div className="action-icon">👤</div>
            <h3>My Profile</h3>
            <p>Complete your profile</p>
          </div>
          <div className="action-card" onClick={() => navigate('/student/calendar')}>
            <div className="action-icon">📅</div>
            <h3>Calendar</h3>
            <p>View upcoming events</p>
          </div>
        </div>
      </div>

      {recentJobs.length > 0 && (
        <div className="recent-jobs-section">
          <div className="section-header">
            <h2>Recent Job Openings</h2>
            <button className="btn-link" onClick={() => navigate('/student/jobs')}>
              View All →
            </button>
          </div>
          <div className="recent-jobs-grid">
            {recentJobs.map(job => (
              <div key={job._id} className="mini-job-card" onClick={() => navigate(`/student/jobs/${job._id}`)}>
                <h3>{job.companyName}</h3>
                <p className="job-title">{job.title}</p>
                <div className="job-meta">
                  <span className="badge">{job.category}</span>
                  <span className="deadline">Apply by: {new Date(job.applyBy).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="student-dashboard-container">
      <StudentSidebar />
      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/jobs" element={<JobList />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/applications" element={<ApplicationList />} />
          <Route path="/announcements" element={<AnnouncementList />} />
          <Route path="/profile" element={<ProfileView />} />
          <Route path="/profile/edit" element={<ProfileEdit />} />
          <Route path="/resume" element={<ResumeList />} />
          <Route path="/calendar" element={<PlacementCalendar />} />
          <Route path="/policy" element={<PolicyView />} />
        </Routes>
      </div>
    </div>
  );
};

export default StudentDashboard;