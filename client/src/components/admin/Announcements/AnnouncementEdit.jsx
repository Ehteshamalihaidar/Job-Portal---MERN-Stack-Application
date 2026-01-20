import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../common/Loader';
import '../../../styles/AnnouncementForm.css';

const AnnouncementEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    priority: 'Medium',
    targetAudience: 'All',
    isPinned: false,
    scheduledFor: '',
  });

  const fetchAnnouncement = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/announcements/${id}`);
      const announcement = response.data.announcement;
      
      setFormData({
        title: announcement.title,
        content: announcement.content,
        priority: announcement.priority,
        targetAudience: announcement.targetAudience,
        isPinned: announcement.isPinned,
        scheduledFor: announcement.scheduledFor 
          ? new Date(announcement.scheduledFor).toISOString().slice(0, 16) 
          : '',
      });
    } catch (error) {
      toast.error('Error fetching announcement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAnnouncement();
  }, [fetchAnnouncement]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    setSubmitting(true);

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.put(`${API_URL}/announcements/${id}`, formData);
      toast.success('Announcement updated successfully!');
      navigate('/admin/announcements');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating announcement');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="announcement-form-container">
      <div className="form-header">
        <h1>Edit Announcement</h1>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/admin/announcements')}
        >
          ← Back to Announcements
        </button>
      </div>

      <form onSubmit={handleSubmit} className="announcement-form">
        <div className="form-group">
          <label>Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter announcement title"
            required
          />
        </div>

        <div className="form-group">
          <label>Content *</label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="Enter announcement content"
            rows="6"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select name="priority" value={formData.priority} onChange={handleChange}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Target Audience</label>
            <select name="targetAudience" value={formData.targetAudience} onChange={handleChange}>
              <option value="All">All Students</option>
              <option value="Core">Core Companies</option>
              <option value="Dream">Dream Companies</option>
              <option value="Marquee">Marquee Companies</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Schedule For (Optional)</label>
          <input
            type="datetime-local"
            name="scheduledFor"
            value={formData.scheduledFor}
            onChange={handleChange}
          />
          <small className="form-text">Leave empty to publish immediately</small>
        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isPinned"
              checked={formData.isPinned}
              onChange={handleChange}
            />
            <span>Pin this announcement</span>
          </label>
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
            {submitting ? 'Updating...' : 'Update Announcement'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AnnouncementEdit;