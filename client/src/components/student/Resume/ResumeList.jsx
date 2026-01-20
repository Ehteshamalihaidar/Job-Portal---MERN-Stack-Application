import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaFileAlt, FaTrash, FaDownload, FaStar } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/Resume.css';

const ResumeList = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/student/resume`);
      setResumes(response.data.resumes);
    } catch (error) {
      toast.error('Error fetching resumes');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

const handleUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  console.log('Selected file:', file);

  if (file.type !== 'application/pdf') {
    toast.error('Only PDF files are allowed');
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    toast.error('File size should be less than 5MB');
    return;
  }

  const formData = new FormData();
  formData.append('resume', file);

  console.log('Uploading file...');

  setUploading(true);
  try {
    const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
    const response = await axios.post(`${API_URL}/student/resume/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('Upload response:', response.data);
    toast.success('Resume uploaded successfully!');
    fetchResumes();
  } catch (error) {
    console.error('Upload error:', error);
    console.error('Error response:', error.response?.data);
    toast.error(error.response?.data?.message || 'Error uploading resume');
  } finally {
    setUploading(false);
    e.target.value = ''; // Reset file input
  }
};

  const handleSetDefault = async (id) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.put(`${API_URL}/student/resume/${id}/default`);
      toast.success('Default resume updated');
      fetchResumes();
    } catch (error) {
      toast.error('Error updating default resume');
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.delete(`${API_URL}/student/resume/${id}`);
      toast.success('Resume deleted successfully');
      fetchResumes();
    } catch (error) {
      toast.error('Error deleting resume');
      console.error(error);
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/student/resume/${id}/download`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Error downloading resume');
      console.error(error);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="resume-container">
      <div className="resume-header">
        <h1>My Resumes</h1>
        <label className="btn btn-primary upload-btn">
          {uploading ? 'Uploading...' : 'Upload Resume'}
          <input
            type="file"
            accept="application/pdf"
            onChange={handleUpload}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {resumes.length === 0 ? (
        <div className="no-resumes">
          <FaFileAlt size={64} />
          <p>No resumes uploaded yet</p>
          <p className="text-muted">Upload your first resume to get started</p>
        </div>
      ) : (
        <div className="resume-grid">
          {resumes.map((resume) => (
            <div key={resume._id} className={`resume-card ${resume.isDefault ? 'default' : ''}`}>
              {resume.isDefault && (
                <div className="default-badge">
                  <FaStar /> Default
                </div>
              )}
              
              <div className="resume-icon">
                <FaFileAlt size={48} />
              </div>

              <div className="resume-info">
                <h3>{resume.originalName}</h3>
                <p className="resume-date">
                  Uploaded: {new Date(resume.createdAt).toLocaleDateString()}
                </p>
                <p className="resume-size">
                  Size: {(resume.size / 1024).toFixed(2)} KB
                </p>
              </div>

              <div className="resume-actions">
                <button
                  className="btn-icon"
                  onClick={() => handleDownload(resume._id, resume.originalName)}
                  title="Download"
                >
                  <FaDownload />
                </button>
                {!resume.isDefault && (
                  <button
                    className="btn-icon"
                    onClick={() => handleSetDefault(resume._id)}
                    title="Set as Default"
                  >
                    <FaStar />
                  </button>
                )}
                <button
                  className="btn-icon btn-danger"
                  onClick={() => handleDelete(resume._id)}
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

export default ResumeList;