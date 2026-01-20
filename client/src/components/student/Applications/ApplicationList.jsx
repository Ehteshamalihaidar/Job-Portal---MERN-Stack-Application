import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import Loader from '../../common/Loader';
import '../../../styles/ApplicationList.css';

const ApplicationList = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/applications/my-applications`);
      setApplications(response.data.applications);
    } catch (error) {
      toast.error('Error fetching applications');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) {
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.delete(`${API_URL}/applications/${id}`);
      toast.success('Application withdrawn successfully');
      fetchApplications();
    } catch (error) {
      toast.error('Error withdrawing application');
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Applied': 'status-applied',
      'Under Review': 'status-review',
      'Shortlisted': 'status-shortlisted',
      'Rejected': 'status-rejected',
      'Selected': 'status-selected',
      'Offer Extended': 'status-offer',
    };
    return colors[status] || 'status-default';
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="application-list-container">
      <h1>My Applications</h1>

      {applications.length === 0 ? (
        <div className="no-applications">
          <p>You haven't applied to any jobs yet</p>
          <button className="btn btn-primary" onClick={() => navigate('/student/jobs')}>
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="applications-grid">
          {applications.map((app) => (
            <div key={app._id} className="application-card">
              <div className="application-header">
                <h3>{app.job?.companyName || 'Company Deleted'}</h3>
                <span className={`status-badge ${getStatusColor(app.status)}`}>
                  {app.status}
                </span>
              </div>
              
              <p className="job-title">{app.job?.title || 'Job no longer available'}</p>
              
              <div className="application-meta">
                <div className="meta-item">
                  <strong>Applied on:</strong>
                  <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                </div>
                {app.job?.jobType && (
                  <div className="meta-item">
                    <strong>Job Type:</strong>
                    <span>{app.job.jobType}</span>
                  </div>
                )}
                {app.job?.fullTimeCTC && (
                  <div className="meta-item">
                    <strong>CTC:</strong>
                    <span>₹{(app.job.fullTimeCTC.min / 100000).toFixed(1)} - {(app.job.fullTimeCTC.max / 100000).toFixed(1)} LPA</span>
                  </div>
                )}
              </div>

              <div className="application-actions">
                {app.job && (
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/student/jobs/${app.job._id}`)}
                  >
                    View Job
                  </button>
                )}
                {app.status === 'Applied' && (
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => handleWithdraw(app._id)}
                  >
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApplicationList;