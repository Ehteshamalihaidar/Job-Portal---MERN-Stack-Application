import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Loader from '../../common/Loader';
import '../../../styles/Analytics.css';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/stats`);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="analytics-container">
      <h1>Analytics Dashboard</h1>

      <div className="analytics-overview">
        <div className="analytics-card analytics-primary">
          <div className="analytics-icon">💼</div>
          <div className="analytics-content">
            <h3>Total Jobs</h3>
            <p className="analytics-number">{stats?.totalJobs || 0}</p>
            <span className="analytics-sub">All time</span>
          </div>
        </div>

        <div className="analytics-card analytics-success">
          <div className="analytics-icon">👥</div>
          <div className="analytics-content">
            <h3>Students</h3>
            <p className="analytics-number">{stats?.totalStudents || 0}</p>
            <span className="analytics-sub">Registered</span>
          </div>
        </div>

        <div className="analytics-card analytics-info">
          <div className="analytics-icon">📄</div>
          <div className="analytics-content">
            <h3>Applications</h3>
            <p className="analytics-number">{stats?.totalApplications || 0}</p>
          </div>
        </div>

        <div className="analytics-card analytics-warning">
          <div className="analytics-icon">✅</div>
          <div className="analytics-content">
            <h3>Active Jobs</h3>
            <p className="analytics-number">{stats?.activeJobs || 0}</p>
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h2>Quick Insights</h2>
        <p style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          For detailed analytics and reports, please visit the Reports section.
        </p>
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button className="btn btn-primary" onClick={() => navigate('/admin/reports')}>
            View Detailed Reports
          </button>
        </div>
      </div>
    </div>
  );
};

export default Analytics;