import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaBriefcase, FaUsers, FaFileAlt, FaCheckCircle } from 'react-icons/fa';
import Loader from '../common/Loader';
import '../../styles/DashboardHome.css';

const DashboardHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/stats`);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="dashboard-home">
      <h1>Admin Dashboard</h1>
      <p className="dashboard-subtitle">Welcome back! Here's what's happening today.</p>

      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate('/admin/jobs')}>
          <div className="stat-icon" style={{ background: '#667eea' }}>
            <FaBriefcase />
          </div>
          <div className="stat-info">
            <h3>{stats?.totalJobs || 0}</h3>
            <p>Total Jobs</p>
            <span className="stat-sub">{stats?.activeJobs || 0} Active</span>
          </div>
        </div>

        <div className="stat-card" onClick={() => navigate('/admin/students')}>
          <div className="stat-icon" style={{ background: '#43e97b' }}>
            <FaUsers />
          </div>
          <div className="stat-info">
            <h3>{stats?.totalStudents || 0}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fa709a' }}>
            <FaFileAlt />
          </div>
          <div className="stat-info">
            <h3>{stats?.totalApplications || 0}</h3>
            <p>Total Applications</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#4facfe' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-info">
            <h3>{stats?.placedStudents || 0}</h3>
            <p>Placed Students</p>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-btn" onClick={() => navigate('/admin/jobs/create')}>
            <FaBriefcase />
            <span>Post New Job</span>
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/announcements/create')}>
            <FaFileAlt />
            <span>Create Announcement</span>
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/bulk/email')}>
            <FaUsers />
            <span>Send Bulk Email</span>
          </button>
          <button className="action-btn" onClick={() => navigate('/admin/reports')}>
            <FaCheckCircle />
            <span>View Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;