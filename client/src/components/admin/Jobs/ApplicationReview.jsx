import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaDownload, FaEye } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/ApplicationReview.css';

const ApplicationReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchApplications = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const [appsRes, jobRes] = await Promise.all([
        axios.get(`${API_URL}/admin/jobs/${id}/applications`),
        axios.get(`${API_URL}/jobs/${id}`),
      ]);
      
      console.log('Applications:', appsRes.data.applications);
      setApplications(appsRes.data.applications);
      setJob(jobRes.data.job);
    } catch (error) {
      toast.error('Error fetching applications');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.put(`${API_URL}/admin/applications/${applicationId}/status`, {
        status: newStatus,
      });
      toast.success('Application status updated');
      fetchApplications();
    } catch (error) {
      toast.error('Error updating status');
      console.error(error);
    }
  };

  const handleViewResume = (resumeId) => {
    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Authentication token not found');
      return;
    }

    window.open(`${API_URL}/admin/resume/${resumeId}/view?token=${token}`, '_blank');
  };

  const handleDownloadResume = async (resumeId, filename) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/resume/${resumeId}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Resume downloaded successfully');
    } catch (error) {
      toast.error('Error downloading resume');
      console.error(error);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="application-review-container">
      <button className="btn-back" onClick={() => navigate('/admin/jobs')}>
        ← Back to Jobs
      </button>

      {job && (
        <div className="job-info-header">
          <h1>{job.companyName} - {job.title}</h1>
          <p>Total Applications: {applications.length}</p>
        </div>
      )}

      <div className="applications-table">
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Email</th>
              <th>CGPA</th>
              <th>Branch</th>
              <th>Resume</th>
              <th>Applied On</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center">No applications yet</td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr key={app._id}>
                  <td>{app.user?.name || 'N/A'}</td>
                  <td>{app.user?.email || 'N/A'}</td>
                  <td>{app.student?.graduation?.cgpa || 'N/A'}</td>
                  <td>{app.student?.graduation?.branch || 'N/A'}</td>
                  <td>
                    {app.resume ? (
                      <div className="resume-actions">
                        <button
                          className="btn-resume-action btn-view-resume"
                          onClick={() => handleViewResume(app.resume._id)}
                          title="View Resume in Browser"
                        >
                          <FaEye /> View
                        </button>
                        <button
                          className="btn-resume-action btn-download-resume"
                          onClick={() => handleDownloadResume(app.resume._id, app.resume.originalName)}
                          title="Download Resume"
                        >
                          <FaDownload />
                        </button>
                      </div>
                    ) : (
                      <span className="no-resume">No Resume</span>
                    )}
                  </td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge status-${app.status?.toLowerCase().replace(' ', '-')}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                      className="status-select"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Selected">Selected</option>
                      <option value="Offer Extended">Offer Extended</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ApplicationReview;