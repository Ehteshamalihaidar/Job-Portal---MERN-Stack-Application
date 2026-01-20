import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../common/Loader';
import '../../../styles/StudentAnnouncements.css';

const AnnouncementList = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/announcements`);
      setAnnouncements(response.data.announcements || []);
    } catch (error) {
      toast.error('Failed to load announcements');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high',
    };
    return colors[priority] || 'priority-low';
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="student-announcements-container">
      <h1>📢 Announcements & Notices</h1>
      <p className="subtitle">Stay updated with the latest placement announcements</p>

      {announcements.length === 0 ? (
        <div className="no-announcements">
          <div className="no-announcements-icon">📭</div>
          <h3>No announcements yet</h3>
          <p>Check back later for updates from the placement cell</p>
        </div>
      ) : (
        <div className="announcements-list">
          {announcements.map((announcement) => (
            <div 
              key={announcement._id} 
              className={`announcement-card ${announcement.isPinned ? 'pinned' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', gap: '15px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 style={{ fontSize: '22px', color: '#333', margin: 0, wordWrap: 'break-word' }}>
                    {announcement.title}
                  </h2>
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

              <div 
                className="announcement-content"
                dangerouslySetInnerHTML={{ __html: announcement.content }}
              />

              <div className="announcement-footer">
                <div className="announcement-meta">
                  <span className="date">
                    📅 Posted on {new Date(announcement.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                  {announcement.scheduledFor && new Date(announcement.scheduledFor) > new Date() && (
                    <span className="scheduled">
                      ⏰ Scheduled for {new Date(announcement.scheduledFor).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementList;