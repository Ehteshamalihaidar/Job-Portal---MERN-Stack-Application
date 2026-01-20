import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { JOB_TYPES, JOB_CATEGORIES, BRANCHES, COLLEGES } from '../../../utils/constants';
import '../../../styles/CreateJob.css';

const CreateJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    title: '',
    jobType: 'Full Time',
    category: 'Core',
    location: '',
    description: '',
    
    internshipStipend: {
      min: '',
      max: '',
    },
    fullTimeCTC: {
      min: '',
      max: '',
    },
    
    applyBy: '',
    dateOfVisit: '',
    
    eligibility: {
      minCGPA: '',
      maxCurrentArrears: '',
      maxHistoryArrears: '',
      branches: [],
      colleges: [],
      passedOutYears: [2025, 2026],
    },
    
    status: 'Open',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleMultiSelect = (e, field) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    
    setFormData(prev => ({
      ...prev,
      eligibility: {
        ...prev.eligibility,
        [field]: selected,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.companyName || !formData.title) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.post(`${API_URL}/admin/jobs`, formData);
      toast.success('Job created successfully!');
      navigate('/admin/jobs');
    } catch (error) {
      toast.error('Error creating job');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-job-container">
      <h1>Create New Job</h1>

      <form onSubmit={handleSubmit} className="create-job-form">
        
        <section className="form-section">
          <h2>Basic Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Job Type *</label>
              <select name="jobType" value={formData.jobType} onChange={handleChange}>
                {JOB_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange}>
                {JOB_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>

          <div className="form-group full-width">
            <label>Job Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Enter job description..."
            />
          </div>
        </section>

        <section className="form-section">
          <h2>Compensation</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Internship Stipend (Min)</label>
              <input
                type="number"
                name="internshipStipend.min"
                value={formData.internshipStipend.min}
                onChange={handleChange}
                placeholder="Per month"
              />
            </div>
            <div className="form-group">
              <label>Internship Stipend (Max)</label>
              <input
                type="number"
                name="internshipStipend.max"
                value={formData.internshipStipend.max}
                onChange={handleChange}
                placeholder="Per month"
              />
            </div>
            <div className="form-group">
              <label>Full Time CTC (Min) *</label>
              <input
                type="number"
                name="fullTimeCTC.min"
                value={formData.fullTimeCTC.min}
                onChange={handleChange}
                placeholder="Per annum"
              />
            </div>
            <div className="form-group">
              <label>Full Time CTC (Max) *</label>
              <input
                type="number"
                name="fullTimeCTC.max"
                value={formData.fullTimeCTC.max}
                onChange={handleChange}
                placeholder="Per annum"
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Important Dates</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Apply By *</label>
              <input
                type="date"
                name="applyBy"
                value={formData.applyBy}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Date of Visit</label>
              <input
                type="date"
                name="dateOfVisit"
                value={formData.dateOfVisit}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Eligibility Criteria</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Minimum CGPA</label>
              <input
                type="number"
                step="0.01"
                name="eligibility.minCGPA"
                value={formData.eligibility.minCGPA}
                onChange={handleChange}
                placeholder="e.g., 6.5"
              />
            </div>
            <div className="form-group">
              <label>Max Current Arrears</label>
              <input
                type="number"
                name="eligibility.maxCurrentArrears"
                value={formData.eligibility.maxCurrentArrears}
                onChange={handleChange}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Max History Arrears</label>
              <input
                type="number"
                name="eligibility.maxHistoryArrears"
                value={formData.eligibility.maxHistoryArrears}
                onChange={handleChange}
                placeholder="0"
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Eligible Branches (Hold Ctrl to select multiple)</label>
              <select
                multiple
                size="5"
                onChange={(e) => handleMultiSelect(e, 'branches')}
                value={formData.eligibility.branches}
              >
                {BRANCHES.map(branch => (
                  <option key={branch} value={branch}>{branch}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Eligible Colleges (Hold Ctrl to select multiple)</label>
              <select
                multiple
                size="5"
                onChange={(e) => handleMultiSelect(e, 'colleges')}
                value={formData.eligibility.colleges}
              >
                {COLLEGES.map(college => (
                  <option key={college} value={college}>{college}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/admin/jobs')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Job'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;