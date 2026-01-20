import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { BRANCHES } from '../../../utils/constants';
import '../../../styles/CreateAnnouncement.css';

const CreateAnnouncement = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'Medium',
    isPinned: false,
    targetAudience: 'All',
    branches: [],
    years: [],
    scheduledFor: '',
    sendEmail: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleMultiSelect = (e) => {
    const options = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      branches: options,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.post(`${API_URL}/announcements`, formData);
      toast.success('Announcement created successfully!');
      navigate('/admin/announcements');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating announcement');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-announcement-container">
      <button className="btn-back" onClick={() => navigate('/admin/announcements')}>
        ← Back to Announcements
      </button>

      <h1>Create New Announcement</h1>

      <form onSubmit={handleSubmit} className="announcement-form">
        <div className="form-section">
          <h2>Announcement Details</h2>

          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter announcement title"
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content *</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows="6"
              placeholder="Enter announcement content"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="targetAudience">Target Audience</label>
              <select
                id="targetAudience"
                name="targetAudience"
                value={formData.targetAudience}
                onChange={handleChange}
              >
                <option value="All">All Students</option>
                <option value="Selected Branches">Selected Branches</option>
                <option value="Selected Years">Selected Years</option>
              </select>
            </div>
          </div>

          {formData.targetAudience === 'Selected Branches' && (
            <div className="form-group">
              <label htmlFor="branches">Select Branches (Hold Ctrl/Cmd for multiple)</label>
              <select
                id="branches"
                multiple
                value={formData.branches}
                onChange={handleMultiSelect}
                size="6"
              >
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>
          )}

          {formData.targetAudience === 'Selected Years' && (
            <div className="form-group">
              <label htmlFor="years">Select Years</label>
              <select
                id="years"
                name="years"
                multiple
                value={formData.years}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions, option => option.value);
                  setFormData(prev => ({ ...prev, years: options }));
                }}
                size="4"
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="scheduledFor">Schedule For Later (Optional)</label>
            <input
              type="datetime-local"
              id="scheduledFor"
              name="scheduledFor"
              value={formData.scheduledFor}
              onChange={handleChange}
            />
            <small>Leave empty to publish immediately</small>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="isPinned"
                checked={formData.isPinned}
                onChange={handleChange}
              />
              <span>Pin this announcement to top</span>
            </label>
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="sendEmail"
                checked={formData.sendEmail}
                onChange={handleChange}
              />
              <span>Send email notification to students</span>
            </label>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={() => navigate('/admin/announcements')}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create Announcement'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAnnouncement;