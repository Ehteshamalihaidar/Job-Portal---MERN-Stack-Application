import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaEye } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/JobManagement.css';

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/jobs`);
      setJobs(response.data.jobs);
    } catch (error) {
      toast.error('Error fetching jobs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.delete(`${API_URL}/admin/jobs/${id}`);
      toast.success('Job deleted successfully');
      fetchJobs();
    } catch (error) {
      toast.error('Error deleting job');
      console.error(error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="job-management-container">
      <div className="job-management-header">
        <h1>Job Management</h1>
        <button className="btn btn-primary" onClick={() => navigate('/admin/jobs/create')}>
          <FaPlus /> Create New Job
        </button>
      </div>

      <div className="job-management-table">
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Title</th>
              <th>Type</th>
              <th>Category</th>
              <th>Apply By</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center">No jobs found</td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr key={job._id}>
                  <td>{job.companyName}</td>
                  <td>{job.title}</td>
                  <td>{job.jobType}</td>
                  <td>
                    <span className={`badge badge-${job.category?.toLowerCase()}`}>
                      {job.category}
                    </span>
                  </td>
                  <td>{formatDate(job.applyBy)}</td>
                  <td>
                    <span className={`status-badge status-${job.status?.toLowerCase()}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="action-buttons">
                    <button
                      className="btn-icon btn-view"
                      onClick={() => navigate(`/admin/jobs/${job._id}/applications`)}
                      title="View Applications"
                    >
                      <FaEye />
                    </button>
                    <button
                      className="btn-icon btn-edit"
                      onClick={() => navigate(`/admin/jobs/${job._id}/edit`)}
                      title="Edit Job"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="btn-icon btn-delete"
                      onClick={() => handleDelete(job._id)}
                      title="Delete Job"
                    >
                      <FaTrash />
                    </button>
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

export default JobManagement;