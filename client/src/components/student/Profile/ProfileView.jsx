import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../common/Loader';
import '../../../styles/Profile.css';

const ProfileView = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/student/profile`);
      setProfile(response.data.student);
    } catch (error) {
      toast.error('Error fetching profile');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!profile) {
    return (
      <div className="profile-empty">
        <h2>No Profile Found</h2>
        <p>Please complete your profile to continue</p>
        <button className="btn btn-primary" onClick={() => navigate('/student/profile/edit')}>
          Complete Profile
        </button>
      </div>
    );
  }

  return (
    <div className="profile-view-container">
      <div className="profile-header">
        <h1>My Profile</h1>
        <button className="btn btn-primary" onClick={() => navigate('/student/profile/edit')}>
          Edit Profile
        </button>
      </div>

      <div className="profile-section">
        <h2>Personal Information</h2>
        <div className="profile-grid">
          <div className="profile-item">
            <strong>Full Name:</strong>
            <span>{profile.firstName} {profile.middleName} {profile.lastName}</span>
          </div>
          <div className="profile-item">
            <strong>Email:</strong>
            <span>{profile.user?.email}</span>
          </div>
          <div className="profile-item">
            <strong>Phone:</strong>
            <span>{profile.phoneNumber || 'N/A'}</span>
          </div>
          <div className="profile-item">
            <strong>Date of Birth:</strong>
            <span>{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="profile-item">
            <strong>Gender:</strong>
            <span>{profile.gender || 'N/A'}</span>
          </div>
          <div className="profile-item">
            <strong>Roll Number:</strong>
            <span>{profile.rollNumber || 'N/A'}</span>
          </div>
        </div>
      </div>

      {profile.tenth && (
        <div className="profile-section">
          <h2>10th Education</h2>
          <div className="profile-grid">
            <div className="profile-item">
              <strong>Board:</strong>
              <span>{profile.tenth.board}</span>
            </div>
            <div className="profile-item">
              <strong>Percentage:</strong>
              <span>{profile.tenth.percentage}%</span>
            </div>
            <div className="profile-item">
              <strong>Year of Passing:</strong>
              <span>{profile.tenth.yearOfPassing}</span>
            </div>
            <div className="profile-item">
              <strong>School:</strong>
              <span>{profile.tenth.school}</span>
            </div>
          </div>
        </div>
      )}

      {profile.twelfth && (
        <div className="profile-section">
          <h2>12th Education</h2>
          <div className="profile-grid">
            <div className="profile-item">
              <strong>Board:</strong>
              <span>{profile.twelfth.board}</span>
            </div>
            <div className="profile-item">
              <strong>Percentage:</strong>
              <span>{profile.twelfth.percentage}%</span>
            </div>
            <div className="profile-item">
              <strong>Year of Passing:</strong>
              <span>{profile.twelfth.yearOfPassing}</span>
            </div>
            <div className="profile-item">
              <strong>School:</strong>
              <span>{profile.twelfth.school}</span>
            </div>
          </div>
        </div>
      )}

      {profile.graduation && (
        <div className="profile-section">
          <h2>Graduation</h2>
          <div className="profile-grid">
            <div className="profile-item">
              <strong>Degree:</strong>
              <span>{profile.graduation.degree}</span>
            </div>
            <div className="profile-item">
              <strong>Branch:</strong>
              <span>{profile.graduation.branch}</span>
            </div>
            <div className="profile-item">
              <strong>College:</strong>
              <span>{profile.graduation.college}</span>
            </div>
            <div className="profile-item">
              <strong>CGPA:</strong>
              <span>{profile.graduation.cgpa}</span>
            </div>
            <div className="profile-item">
              <strong>Semester:</strong>
              <span>{profile.graduation.semester}</span>
            </div>
            <div className="profile-item">
              <strong>Passed Out Year:</strong>
              <span>{profile.graduation.passedOutYear}</span>
            </div>
          </div>
        </div>
      )}

      <div className="profile-section">
        <h2>Arrears Information</h2>
        <div className="profile-grid">
          <div className="profile-item">
            <strong>Current Arrears:</strong>
            <span>{profile.currentArrears || 0}</span>
          </div>
          <div className="profile-item">
            <strong>History Arrears:</strong>
            <span>{profile.historyArrears || 0}</span>
          </div>
        </div>
      </div>

      {(profile.fatherName || profile.motherName) && (
        <div className="profile-section">
          <h2>Parent Information</h2>
          <div className="profile-grid">
            {profile.fatherName && (
              <>
                <div className="profile-item">
                  <strong>Father's Name:</strong>
                  <span>{profile.fatherName}</span>
                </div>
                <div className="profile-item">
                  <strong>Father's Occupation:</strong>
                  <span>{profile.fatherOccupation || 'N/A'}</span>
                </div>
                <div className="profile-item">
                  <strong>Father's Phone:</strong>
                  <span>{profile.fatherPhone || 'N/A'}</span>
                </div>
              </>
            )}
            {profile.motherName && (
              <>
                <div className="profile-item">
                  <strong>Mother's Name:</strong>
                  <span>{profile.motherName}</span>
                </div>
                <div className="profile-item">
                  <strong>Mother's Occupation:</strong>
                  <span>{profile.motherOccupation || 'N/A'}</span>
                </div>
                <div className="profile-item">
                  <strong>Mother's Phone:</strong>
                  <span>{profile.motherPhone || 'N/A'}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileView;