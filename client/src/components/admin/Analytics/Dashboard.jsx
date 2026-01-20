import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../../../styles/Analytics.css';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState({
    totalJobs: 0,
    activeJobs: 0,
    closedJobs: 0,
    totalStudents: 0,
    totalApplications: 0,
    selectedStudents: 0,
    categoryWiseJobs: {},
    recentApplications: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      const [statsRes, jobsRes, studentsRes, appsRes] = await Promise.all([
        axios.get(`${API_URL}/admin/stats`),
        axios.get(`${API_URL}/admin/jobs`),
        axios.get(`${API_URL}/admin/students`),
        axios.get(`${API_URL}/applications/my-applications`).catch(() => ({ data: { applications: [] } }))
      ]);

      const jobs = jobsRes.data.jobs;
      const students = studentsRes.data.students;

      const categoryWise = {};
      jobs.forEach(job => {
        categoryWise[job.category] = (categoryWise[job.category] || 0) + 1;
      });

      const selectedCount = 0; 

      setAnalytics({
        totalJobs: statsRes.data.stats.totalJobs || 0,
        activeJobs: statsRes.data.stats.activeJobs || 0,
        closedJobs: jobs.filter(j => j.status === 'Closed').length,
        totalStudents: statsRes.data.stats.totalStudents || 0,
        totalApplications: statsRes.data.stats.totalApplications || 0,
        selectedStudents: selectedCount,
        categoryWiseJobs: categoryWise,
        recentApplications: [],
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Error loading analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="analytics-container"><p>Loading analytics...</p></div>;
  }

  return (
    <div className="analytics-container">
      <h1>Analytics Dashboard</h1>
      
      <div className="analytics-overview">
        <div className="analytics-card analytics-primary">
          <div className="analytics-icon">📊</div>
          <div className="analytics-content">
            <h3>Total Jobs Posted</h3>
            <p className="analytics-number">{analytics.totalJobs}</p>
            <span className="analytics-sub">
              {analytics.activeJobs} Active • {analytics.closedJobs} Closed
            </span>
          </div>
        </div>

        <div className="analytics-card analytics-success">
          <div className="analytics-icon">👥</div>
          <div className="analytics-content">
            <h3>Total Students</h3>
            <p className="analytics-number">{analytics.totalStudents}</p>
            <span className="analytics-sub">
              {analytics.selectedStudents} Placed
            </span>
          </div>
        </div>

        <div className="analytics-card analytics-info">
          <div className="analytics-icon">📝</div>
          <div className="analytics-content">
            <h3>Total Applications</h3>
            <p className="analytics-number">{analytics.totalApplications}</p>
            <span className="analytics-sub">
              All job applications
            </span>
          </div>
        </div>

        <div className="analytics-card analytics-warning">
          <div className="analytics-icon">🎯</div>
          <div className="analytics-content">
            <h3>Placement Rate</h3>
            <p className="analytics-number">
              {analytics.totalStudents > 0 
                ? Math.round((analytics.selectedStudents / analytics.totalStudents) * 100)
                : 0}%
            </p>
            <span className="analytics-sub">
              Current placement rate
            </span>
          </div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-card">
          <h2>Jobs by Category</h2>
          <div className="category-stats">
            {Object.entries(analytics.categoryWiseJobs).length > 0 ? (
              Object.entries(analytics.categoryWiseJobs).map(([category, count]) => (
                <div key={category} className="category-item">
                  <div className="category-info">
                    <span className="category-name">{category}</span>
                    <span className="category-count">{count} jobs</span>
                  </div>
                  <div className="category-bar">
                    <div 
                      className="category-bar-fill"
                      style={{ 
                        width: `${(count / analytics.totalJobs) * 100}%`,
                        background: getCategoryColor(category)
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No jobs posted yet</p>
            )}
          </div>
        </div>

        <div className="chart-card">
          <h2>Quick Stats</h2>
          <div className="quick-stats-grid">
            <div className="quick-stat-item">
              <div className="quick-stat-label">Active Jobs</div>
              <div className="quick-stat-value">{analytics.activeJobs}</div>
            </div>
            <div className="quick-stat-item">
              <div className="quick-stat-label">Closed Jobs</div>
              <div className="quick-stat-value">{analytics.closedJobs}</div>
            </div>
            <div className="quick-stat-item">
              <div className="quick-stat-label">Total Students</div>
              <div className="quick-stat-value">{analytics.totalStudents}</div>
            </div>
            <div className="quick-stat-item">
              <div className="quick-stat-label">Applications</div>
              <div className="quick-stat-value">{analytics.totalApplications}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h2>Insights</h2>
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-icon">💡</div>
            <div className="insight-content">
              <h3>Average Applications per Job</h3>
              <p className="insight-value">
                {analytics.totalJobs > 0 
                  ? Math.round(analytics.totalApplications / analytics.totalJobs)
                  : 0}
              </p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">📈</div>
            <div className="insight-content">
              <h3>Most Popular Category</h3>
              <p className="insight-value">
                {Object.entries(analytics.categoryWiseJobs).length > 0
                  ? Object.entries(analytics.categoryWiseJobs).sort((a, b) => b[1] - a[1])[0][0]
                  : 'N/A'}
              </p>
            </div>
          </div>
          <div className="insight-card">
            <div className="insight-icon">🎓</div>
            <div className="insight-content">
              <h3>Student Engagement</h3>
              <p className="insight-value">
                {analytics.totalStudents > 0
                  ? Math.round((analytics.totalApplications / analytics.totalStudents) * 100) / 100
                  : 0} apps/student
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const getCategoryColor = (category) => {
  const colors = {
    'Core': '#2196F3',
    'IT Services': '#4CAF50',
    'Dream': '#9C27B0',
    'Marquee': '#FF9800',
    'Regular Intern': '#00BCD4',
  };
  return colors[category] || '#667eea';
};

export default Dashboard;