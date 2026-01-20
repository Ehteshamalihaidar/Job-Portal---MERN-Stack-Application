import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaThumbtack, FaCalendar } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/AnnouncementList.css';

const AnnouncementList = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/announcements?limit=50`);
      setAnnouncements(response.data.announcements);
    } catch (error) {
      toast.error('Error fetching announcements');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.delete(`${API_URL}/announcements/${id}`);
      toast.success('Announcement deleted successfully');
      fetchAnnouncements();
    } catch (error) {
      toast.error('Error deleting announcement');
      console.error(error);
    }
  };

  const handleTogglePin = async (id) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.patch(`${API_URL}/announcements/${id}/pin`);
      toast.success('Pin status updated');
      fetchAnnouncements();
    } catch (error) {
      toast.error('Error updating pin status');
      console.error(error);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high',
    };
    return colors[priority] || 'priority-medium';
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="announcement-list-container">
      <div className="announcement-header">
        <h1>Announcements</h1>
        <button 
          className="btn btn-primary"
          onClick={() => navigate('/admin/announcements/create')}
        >
          <FaPlus /> Create Announcement
        </button>
      </div>

      {announcements.length === 0 ? (
        <div className="no-announcements">
          <p>No announcements found</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/admin/announcements/create')}
          >
            Create First Announcement
          </button>
        </div>
      ) : (
        <div className="announcements-grid">
          {announcements.map((announcement) => (
            <div 
              key={announcement._id} 
              className={`announcement-card ${announcement.isPinned ? 'pinned' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '15px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: '20px', color: '#333', margin: 0, wordWrap: 'break-word' }}>
                    {announcement.title}
                  </h3>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0, alignItems: 'center' }}>
                  {announcement.isPinned && (
                    <span style={{ padding: '5px 12px', background: '#f59e0b', color: 'white', borderRadius: '5px', fontSize: '12px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
                      📌 Pinned
                    </span>
                  )}
                  <span className={`priority-badge ${getPriorityColor(announcement.priority)}`}>
                    {announcement.priority}
                  </span>
                </div>
              </div>

              <div className="announcement-content">
                <p>{announcement.content.substring(0, 150)}...</p>
              </div>

              <div className="announcement-meta">
                <div className="meta-item">
                  <strong>Target:</strong> {announcement.targetAudience}
                </div>
                <div className="meta-item">
                  <FaCalendar />
                  <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="announcement-actions">
                <button
                  className={`btn-icon ${announcement.isPinned ? 'btn-pinned' : 'btn-pin'}`}
                  onClick={() => handleTogglePin(announcement._id)}
                  title={announcement.isPinned ? 'Unpin' : 'Pin'}
                >
                  <FaThumbtack />
                </button>
                <button
                  className="btn-icon btn-edit"
                  onClick={() => navigate(`/admin/announcements/${announcement._id}/edit`)}
                  title="Edit"
                >
                  <FaEdit />
                </button>
                <button
                  className="btn-icon btn-delete"
                  onClick={() => handleDelete(announcement._id)}
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementList;