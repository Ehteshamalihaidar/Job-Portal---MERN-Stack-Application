import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Loader from '../../common/Loader';
import '../../../styles/StudentDetails.css';

const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentDetails();
  }, [id]);

  const fetchStudentDetails = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/students/${id}`);
      console.log('Student details:', response.data);
      setStudent(response.data.student);
    } catch (error) {
      console.error('Error fetching student details:', error);
      toast.error(error.response?.data?.message || 'Error fetching student details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!student) {
    return (
      <div className="student-details-container">
        <button className="btn-back" onClick={() => navigate('/admin/students')}>
          ← Back to Students
        </button>
        <div className="no-data">
          <p>Student not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-details-container">
      <button className="btn-back" onClick={() => navigate('/admin/students')}>
        ← Back to Students
      </button>

      <h1>Student Details</h1>

      <div className="detail-section">
        <h2>Personal Information</h2>
        <div className="detail-grid">
          <div><strong>Name:</strong> {student.firstName} {student.middleName} {student.lastName}</div>
          <div><strong>Email:</strong> {student.user?.email}</div>
          <div><strong>Phone:</strong> {student.phoneNumber || 'N/A'}</div>
          <div><strong>Roll Number:</strong> {student.rollNumber || 'N/A'}</div>
          <div><strong>Gender:</strong> {student.gender || 'N/A'}</div>
          <div><strong>Date of Birth:</strong> {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}</div>
        </div>
      </div>

      {student.graduation && (
        <div className="detail-section">
          <h2>Academic Information</h2>
          <div className="detail-grid">
            <div><strong>Degree:</strong> {student.graduation.degree || 'N/A'}</div>
            <div><strong>Branch:</strong> {student.graduation.branch || 'N/A'}</div>
            <div><strong>College:</strong> {student.graduation.college || 'N/A'}</div>
            <div><strong>CGPA:</strong> {student.graduation.cgpa || 'N/A'}</div>
            <div><strong>Semester:</strong> {student.graduation.semester || 'N/A'}</div>
            <div><strong>Passed Out Year:</strong> {student.graduation.passedOutYear || 'N/A'}</div>
          </div>
        </div>
      )}

      <div className="detail-section">
        <h2>Arrears Information</h2>
        <div className="detail-grid">
          <div><strong>Current Arrears:</strong> {student.currentArrears || 0}</div>
          <div><strong>History Arrears:</strong> {student.historyArrears || 0}</div>
        </div>
      </div>

      {student.tenth && (
        <div className="detail-section">
          <h2>10th Education</h2>
          <div className="detail-grid">
            <div><strong>Board:</strong> {student.tenth.board || 'N/A'}</div>
            <div><strong>Percentage:</strong> {student.tenth.percentage || 'N/A'}%</div>
            <div><strong>Year:</strong> {student.tenth.yearOfPassing || 'N/A'}</div>
            <div><strong>School:</strong> {student.tenth.school || 'N/A'}</div>
          </div>
        </div>
      )}

      {student.twelfth && (
        <div className="detail-section">
          <h2>12th Education</h2>
          <div className="detail-grid">
            <div><strong>Board:</strong> {student.twelfth.board || 'N/A'}</div>
            <div><strong>Percentage:</strong> {student.twelfth.percentage || 'N/A'}%</div>
            <div><strong>Year:</strong> {student.twelfth.yearOfPassing || 'N/A'}</div>
            <div><strong>School:</strong> {student.twelfth.school || 'N/A'}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDetails;