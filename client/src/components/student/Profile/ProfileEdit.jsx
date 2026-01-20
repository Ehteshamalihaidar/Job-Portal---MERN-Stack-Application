import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { validateCGPA, validatePercentage } from '../../../utils/validators';
import '../../../styles/ProfileEdit.css';

const ProfileEdit = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    rollNumber: '',
    phoneNumber: '',
    
    tenth: {
      board: '',
      percentage: '',
      yearOfPassing: '',
      school: '',
    },
    twelfth: {
      board: '',
      percentage: '',
      yearOfPassing: '',
      school: '',
    },
    graduation: {
      degree: '',
      branch: '',
      college: '',
      cgpa: '',
      semester: '',
      passedOutYear: '',
    },
    
    currentArrears: 0,
    historyArrears: 0,
    
    fatherName: '',
    fatherOccupation: '',
    fatherPhone: '',
    motherName: '',
    motherOccupation: '',
    motherPhone: '',
    
    currentAddress: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/student/profile`);
      if (response.data.student) {
        setFormData({ ...formData, ...response.data.student });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.firstName || !formData.lastName) {
      toast.error('First name and last name are required');
      return;
    }

    setLoading(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.put(`${API_URL}/student/profile`, formData);
      toast.success('Profile updated successfully!');
      navigate('/student/profile');
    } catch (error) {
      toast.error('Error updating profile');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-edit-container">
      <h1>Edit Profile</h1>

      <form onSubmit={handleSubmit} className="profile-edit-form">
        
        <section className="form-section">
          <h2>Personal Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Middle Name</label>
              <input
                type="text"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth?.split('T')[0] || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange}>
                <option value="">Select Gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Roll Number</label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>10th Education</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Board</label>
              <input
                type="text"
                name="tenth.board"
                value={formData.tenth?.board || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Percentage</label>
              <input
                type="number"
                step="0.01"
                name="tenth.percentage"
                value={formData.tenth?.percentage || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Year of Passing</label>
              <input
                type="number"
                name="tenth.yearOfPassing"
                value={formData.tenth?.yearOfPassing || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>School Name</label>
              <input
                type="text"
                name="tenth.school"
                value={formData.tenth?.school || ''}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>12th Education</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Board</label>
              <input
                type="text"
                name="twelfth.board"
                value={formData.twelfth?.board || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Percentage</label>
              <input
                type="number"
                step="0.01"
                name="twelfth.percentage"
                value={formData.twelfth?.percentage || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Year of Passing</label>
              <input
                type="number"
                name="twelfth.yearOfPassing"
                value={formData.twelfth?.yearOfPassing || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>School Name</label>
              <input
                type="text"
                name="twelfth.school"
                value={formData.twelfth?.school || ''}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Graduation</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Degree</label>
              <input
                type="text"
                name="graduation.degree"
                value={formData.graduation?.degree || ''}
                onChange={handleChange}
                placeholder="e.g., B.Tech"
              />
            </div>
            <div className="form-group">
              <label>Branch</label>
              <input
                type="text"
                name="graduation.branch"
                value={formData.graduation?.branch || ''}
                onChange={handleChange}
                placeholder="e.g., Computer Science"
              />
            </div>
            <div className="form-group">
              <label>College</label>
              <input
                type="text"
                name="graduation.college"
                value={formData.graduation?.college || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>CGPA</label>
              <input
                type="number"
                step="0.01"
                name="graduation.cgpa"
                value={formData.graduation?.cgpa || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Current Semester</label>
              <input
                type="number"
                name="graduation.semester"
                value={formData.graduation?.semester || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Passed Out Year</label>
              <input
                type="number"
                name="graduation.passedOutYear"
                value={formData.graduation?.passedOutYear || ''}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Arrears Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Current Arrears</label>
              <input
                type="number"
                name="currentArrears"
                value={formData.currentArrears}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>History Arrears</label>
              <input
                type="number"
                name="historyArrears"
                value={formData.historyArrears}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Parent Information</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Father's Name</label>
              <input
                type="text"
                name="fatherName"
                value={formData.fatherName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Father's Occupation</label>
              <input
                type="text"
                name="fatherOccupation"
                value={formData.fatherOccupation}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Father's Phone</label>
              <input
                type="tel"
                name="fatherPhone"
                value={formData.fatherPhone}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Mother's Name</label>
              <input
                type="text"
                name="motherName"
                value={formData.motherName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Mother's Occupation</label>
              <input
                type="text"
                name="motherOccupation"
                value={formData.motherOccupation}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Mother's Phone</label>
              <input
                type="tel"
                name="motherPhone"
                value={formData.motherPhone}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Current Address</h2>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Street</label>
              <input
                type="text"
                name="currentAddress.street"
                value={formData.currentAddress?.street || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="currentAddress.city"
                value={formData.currentAddress?.city || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                name="currentAddress.state"
                value={formData.currentAddress?.state || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Pincode</label>
              <input
                type="text"
                name="currentAddress.pincode"
                value={formData.currentAddress?.pincode || ''}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Country</label>
              <input
                type="text"
                name="currentAddress.country"
                value={formData.currentAddress?.country || 'India'}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/student/profile')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileEdit;