import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCheckSquare, FaSquare, FaEnvelope } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/BulkApplicationUpdate.css';

const BulkApplicationUpdate = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApps, setSelectedApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    jobId: '',
    status: '',
  });
  const [jobs, setJobs] = useState([]);
  const [newStatus, setNewStatus] = useState('');
  const [sendEmail, setSendEmail] = useState(true);

  const statuses = [
    'Applied',
    'Under Review',
    'Shortlisted',
    'Rejected',
    'Selected',
    'Offer Extended',
  ];

  const fetchJobs = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/jobs`);
      setJobs(response.data.jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const fetchApplications = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      let url = `${API_URL}/admin/applications`;
      
      const params = new URLSearchParams();
      if (filters.jobId) params.append('jobId', filters.jobId);
      if (filters.status) params.append('status', filters.status);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url);
      setApplications(response.data.applications || []);
    } catch (error) {
      toast.error('Error fetching applications');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters.jobId, filters.status]);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, [fetchApplications]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    setLoading(true);
    fetchApplications();
  };

  const handleSelectAll = () => {
    if (selectedApps.length === applications.length) {
      setSelectedApps([]);
    } else {
      setSelectedApps(applications.map(app => app._id));
    }
  };

  const handleSelectApp = (appId) => {
    setSelectedApps(prev => {
      if (prev.includes(appId)) {
        return prev.filter(id => id !== appId);
      } else {
        return [...prev, appId];
      }
    });
  };

  const handleBulkUpdate = async () => {
    if (selectedApps.length === 0) {
      toast.warning('Please select at least one application');
      return;
    }

    if (!newStatus) {
      toast.warning('Please select a new status');
      return;
    }

    if (!window.confirm(`Update ${selectedApps.length} application(s) to "${newStatus}"?`)) {
      return;
    }

    setSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.put(`${API_URL}/admin/applications/bulk-update`, {
        applicationIds: selectedApps,
        status: newStatus,
        sendEmail: sendEmail,
      });

      toast.success(`${selectedApps.length} application(s) updated successfully!`);
      setSelectedApps([]);
      setNewStatus('');
      fetchApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating applications');
      console.error(error);
    } finally {
      setSubmitting(false);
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
    <div className="bulk-operations-container">
      <h1>Bulk Application Update</h1>

      <div className="filters-section">
        <h2>Filters</h2>
        <div className="filter-row">
          <div className="form-group">
            <label>Job</label>
            <select name="jobId" value={filters.jobId} onChange={handleFilterChange}>
              <option value="">All Jobs</option>
              {jobs.map(job => (
                <option key={job._id} value={job._id}>
                  {job.companyName} - {job.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">All Statuses</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <button className="btn btn-primary" onClick={handleApplyFilters}>
            Apply Filters
          </button>
        </div>
      </div>

      <div className="bulk-actions-section">
        <div className="selection-info">
          <button className="btn-select-all" onClick={handleSelectAll}>
            {selectedApps.length === applications.length ? (
              <FaCheckSquare />
            ) : (
              <FaSquare />
            )}
            <span>
              {selectedApps.length === applications.length
                ? 'Deselect All'
                : 'Select All'}
            </span>
          </button>
          <span className="selected-count">
            {selectedApps.length} of {applications.length} selected
          </span>
        </div>

        <div className="action-controls">
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            disabled={selectedApps.length === 0}
          >
            <option value="">Select New Status</option>
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <label className="email-checkbox">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              disabled={selectedApps.length === 0}
            />
            <FaEnvelope />
            <span>Send Email Notification</span>
          </label>

          <button
            className="btn btn-success"
            onClick={handleBulkUpdate}
            disabled={submitting || selectedApps.length === 0 || !newStatus}
          >
            {submitting ? 'Updating...' : `Update ${selectedApps.length} Application(s)`}
          </button>
        </div>
      </div>

      <div className="applications-table-container">
        {applications.length === 0 ? (
          <div className="no-data">
            <p>No applications found matching the filters</p>
          </div>
        ) : (
          <table className="applications-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selectedApps.length === applications.length}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Job</th>
                <th>Company</th>
                <th>Current Status</th>
                <th>Applied Date</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr
                  key={app._id}
                  className={selectedApps.includes(app._id) ? 'selected-row' : ''}
                >
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedApps.includes(app._id)}
                      onChange={() => handleSelectApp(app._id)}
                    />
                  </td>
                  <td>{app.user?.name || 'N/A'}</td>
                  <td>{app.user?.email || 'N/A'}</td>
                  <td>{app.job?.title || 'N/A'}</td>
                  <td>{app.job?.companyName || 'N/A'}</td>
                  <td>
                    <span className={`status-badge ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BulkApplicationUpdate;