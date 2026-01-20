import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaEnvelope, FaFilter } from 'react-icons/fa';
import { BRANCHES } from '../../../utils/constants';
import '../../../styles/BulkEmailSender.css';

const BulkEmailSender = () => {
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    sendToAll: true,
  });
  const [filters, setFilters] = useState({
    branches: [],
    minCGPA: '',
    colleges: [],
  });
  const [colleges, setColleges] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [previewCount, setPreviewCount] = useState(0);

  useEffect(() => {
    fetchColleges();
  }, []);

  const fetchColleges = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/students`);
      const uniqueColleges = [...new Set(
        response.data.students
          .map(s => s.graduation?.collegeName)
          .filter(Boolean)
      )];
      setColleges(uniqueColleges);
    } catch (error) {
      console.error('Error fetching colleges:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMultiSelect = (name, options) => {
    setFilters(prev => ({
      ...prev,
      [name]: options,
    }));
  };

  const handlePreview = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      let params = '';
      if (!formData.sendToAll) {
        const queryParams = new URLSearchParams();
        if (filters.branches.length > 0) {
          queryParams.append('branches', filters.branches.join(','));
        }
        if (filters.minCGPA) {
          queryParams.append('minCGPA', filters.minCGPA);
        }
        if (filters.colleges.length > 0) {
          queryParams.append('colleges', filters.colleges.join(','));
        }
        params = `?${queryParams.toString()}`;
      }

      const response = await axios.get(`${API_URL}/admin/students${params}`);
      setPreviewCount(response.data.students?.length || 0);
      toast.info(`This will send to ${response.data.students?.length || 0} students`);
    } catch (error) {
      toast.error('Error calculating recipient count');
      console.error(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.subject || !formData.message) {
      toast.warning('Please fill in subject and message');
      return;
    }

    if (!window.confirm(`Send email to ${previewCount || 'all'} students?`)) {
      return;
    }

    setSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      const payload = {
        subject: formData.subject,
        message: formData.message,
      };

      if (!formData.sendToAll) {
        payload.filters = filters;
      }

      const response = await axios.post(`${API_URL}/admin/students/bulk-email`, payload);
      
      toast.success(response.data.message);
      
      setFormData({
        subject: '',
        message: '',
        sendToAll: true,
      });
      setFilters({
        branches: [],
        minCGPA: '',
        colleges: [],
      });
      setPreviewCount(0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error sending emails');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bulk-email-container">
      <h1>
        <FaEnvelope /> Bulk Email Sender
      </h1>

      <form onSubmit={handleSubmit} className="email-form">
        <div className="form-section">
          <h2>Email Content</h2>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              placeholder="Enter email subject"
            />
          </div>

          <div className="form-group">
            <label htmlFor="message">Message *</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows="10"
              placeholder="Enter email message (HTML supported)"
            />
            <small>You can use HTML tags for formatting</small>
          </div>
        </div>

        <div className="form-section">
          <h2>
            <FaFilter /> Recipients
          </h2>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="sendToAll"
                checked={formData.sendToAll}
                onChange={handleChange}
              />
              <span>Send to All Students</span>
            </label>
          </div>

          {!formData.sendToAll && (
            <>
              <div className="form-group">
                <label>Filter by Branches</label>
                <select
                  multiple
                  value={filters.branches}
                  onChange={(e) => {
                    const options = Array.from(e.target.selectedOptions, option => option.value);
                    handleMultiSelect('branches', options);
                  }}
                  size="6"
                >
                  {BRANCHES.map(branch => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
                <small>Hold Ctrl/Cmd to select multiple</small>
              </div>

              <div className="form-group">
                <label htmlFor="minCGPA">Minimum CGPA</label>
                <input
                  type="number"
                  id="minCGPA"
                  name="minCGPA"
                  value={filters.minCGPA}
                  onChange={handleFilterChange}
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g., 7.5"
                />
              </div>

              <div className="form-group">
                <label>Filter by Colleges</label>
                <select
                  multiple
                  value={filters.colleges}
                  onChange={(e) => {
                    const options = Array.from(e.target.selectedOptions, option => option.value);
                    handleMultiSelect('colleges', options);
                  }}
                  size="4"
                >
                  {colleges.map(college => (
                    <option key={college} value={college}>
                      {college}
                    </option>
                  ))}
                </select>
                <small>Hold Ctrl/Cmd to select multiple</small>
              </div>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handlePreview}
              >
                Preview Recipient Count
              </button>

              {previewCount > 0 && (
                <div className="preview-count">
                  <strong>Will send to: {previewCount} students</strong>
                </div>
              )}
            </>
          )}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={submitting}
          >
            {submitting ? 'Sending...' : 'Send Emails'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BulkEmailSender;