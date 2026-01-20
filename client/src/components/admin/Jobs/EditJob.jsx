import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../common/Loader';
import { BRANCHES, COLLEGES } from '../../../utils/constants';
import '../../../styles/CreateJob.css';

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    title: '',
    description: '',
    jobType: 'Full Time',
    category: 'Core',
    location: '',
    status: 'Open',
    applyBy: '',
    dateOfVisit: '',
    internshipStipend: '',
    fullTimeCTC: {
      min: '',
      max: '',
    },
    eligibility: {
      minCGPA: '',
      maxCurrentArrears: '',
      maxHistoryArrears: '',
      branches: [],
      colleges: [],
      gender: 'BOTH',
    },
  });

  const fetchJobDetails = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs/${id}`);
      const job = response.data.job;

      const formattedJob = {
        ...job,
        applyBy: job.applyBy ? new Date(job.applyBy).toISOString().split('T')[0] : '',
        dateOfVisit: job.dateOfVisit ? new Date(job.dateOfVisit).toISOString().split('T')[0] : '',
        internshipStipend: job.internshipStipend || '',
        fullTimeCTC: {
          min: job.fullTimeCTC?.min || '',
          max: job.fullTimeCTC?.max || '',
        },
        eligibility: {
          minCGPA: job.eligibility?.minCGPA || '',
          maxCurrentArrears: job.eligibility?.maxCurrentArrears ?? '',
          maxHistoryArrears: job.eligibility?.maxHistoryArrears ?? '',
          branches: job.eligibility?.branches || [],
          colleges: job.eligibility?.colleges || [],
          gender: job.eligibility?.gender || 'BOTH',
        },
      };

      setFormData(formattedJob);
    } catch (error) {
      toast.error('Error fetching job details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('fullTimeCTC.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        fullTimeCTC: {
          ...prev.fullTimeCTC,
          [field]: value,
        },
      }));
    } else if (name.startsWith('eligibility.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        eligibility: {
          ...prev.eligibility,
          [field]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleMultiSelect = (e, field) => {
    const options = Array.from(e.target.selectedOptions, option => option.value);
    setFormData((prev) => ({
      ...prev,
      eligibility: {
        ...prev.eligibility,
        [field]: options,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      const payload = {
        ...formData,
        internshipStipend: formData.internshipStipend ? Number(formData.internshipStipend) : undefined,
        fullTimeCTC: {
          min: formData.fullTimeCTC.min ? Number(formData.fullTimeCTC.min) : undefined,
          max: formData.fullTimeCTC.max ? Number(formData.fullTimeCTC.max) : undefined,
        },
        eligibility: {
          ...formData.eligibility,
          minCGPA: formData.eligibility.minCGPA ? Number(formData.eligibility.minCGPA) : undefined,
          maxCurrentArrears: formData.eligibility.maxCurrentArrears !== '' ? Number(formData.eligibility.maxCurrentArrears) : undefined,
          maxHistoryArrears: formData.eligibility.maxHistoryArrears !== '' ? Number(formData.eligibility.maxHistoryArrears) : undefined,
        },
      };

      await axios.put(`${API_URL}/admin/jobs/${id}`, payload);
      toast.success('Job updated successfully!');
      navigate('/admin/jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating job');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="create-job-container">
      <button className="btn-back" onClick={() => navigate('/admin/jobs')}>
        ← Back to Jobs
      </button>

      <h1>Edit Job</h1>

      <form onSubmit={handleSubmit} className="create-job-form">
        {/* Basic Information */}
        <div className="form-section">
          <h2>Basic Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="companyName">Company Name *</label>
              <input
                type="text"
                id="companyName"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="jobType">Job Type *</label>
              <select
                id="jobType"
                name="jobType"
                value={formData.jobType}
                onChange={handleChange}
                required
              >
                <option value="Full Time">Full Time</option>
                <option value="Intern Leads To Full Time">Intern Leads To Full Time</option>
                <option value="6 Month Internship">6 Month Internship</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="Core">Core</option>
                <option value="IT Services">IT Services</option>
                <option value="Dream">Dream</option>
                <option value="Marquee">Marquee</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
              />
            </div>
          </div>
        </div>

        {/* Compensation */}
        <div className="form-section">
          <h2>Compensation</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="internshipStipend">Internship Stipend (₹/month)</label>
              <input
                type="number"
                id="internshipStipend"
                name="internshipStipend"
                value={formData.internshipStipend}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="fullTimeCTC.min">Full-Time CTC Min (₹)</label>
              <input
                type="number"
                id="fullTimeCTC.min"
                name="fullTimeCTC.min"
                value={formData.fullTimeCTC.min}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="fullTimeCTC.max">Full-Time CTC Max (₹)</label>
              <input
                type="number"
                id="fullTimeCTC.max"
                name="fullTimeCTC.max"
                value={formData.fullTimeCTC.max}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Important Dates */}
        <div className="form-section">
          <h2>Important Dates</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="applyBy">Apply By *</label>
              <input
                type="date"
                id="applyBy"
                name="applyBy"
                value={formData.applyBy}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateOfVisit">Date of Visit</label>
              <input
                type="date"
                id="dateOfVisit"
                name="dateOfVisit"
                value={formData.dateOfVisit}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Eligibility Criteria */}
        <div className="form-section">
          <h2>Eligibility Criteria</h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="eligibility.minCGPA">Minimum CGPA</label>
              <input
                type="number"
                step="0.01"
                id="eligibility.minCGPA"
                name="eligibility.minCGPA"
                value={formData.eligibility.minCGPA}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="eligibility.maxCurrentArrears">Max Current Arrears</label>
              <input
                type="number"
                id="eligibility.maxCurrentArrears"
                name="eligibility.maxCurrentArrears"
                value={formData.eligibility.maxCurrentArrears}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="eligibility.maxHistoryArrears">Max History Arrears</label>
              <input
                type="number"
                id="eligibility.maxHistoryArrears"
                name="eligibility.maxHistoryArrears"
                value={formData.eligibility.maxHistoryArrears}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="eligibility.gender">Gender</label>
              <select
                id="eligibility.gender"
                name="eligibility.gender"
                value={formData.eligibility.gender}
                onChange={handleChange}
              >
                <option value="BOTH">Both</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="branches">Eligible Branches (Hold Ctrl/Cmd to select multiple)</label>
              <select
                id="branches"
                multiple
                value={formData.eligibility.branches}
                onChange={(e) => handleMultiSelect(e, 'branches')}
                size="5"
              >
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="colleges">Eligible Colleges (Hold Ctrl/Cmd to select multiple)</label>
              <select
                id="colleges"
                multiple
                value={formData.eligibility.colleges}
                onChange={(e) => handleMultiSelect(e, 'colleges')}
                size="5"
              >
                {COLLEGES.map((college) => (
                  <option key={college} value={college}>
                    {college}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/jobs')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Job'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditJob;