import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaEye } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/StudentList.css';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/students`);
      setStudents(response.data.students);
    } catch (error) {
      toast.error('Error fetching students');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="student-list-container">
      <h1>Student Management</h1>

      <div className="student-table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Roll Number</th>
              <th>Branch</th>
              <th>CGPA</th>
              <th>College</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center">No students found</td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student._id}>
                  <td>{student.user?.name}</td>
                  <td>{student.user?.email}</td>
                  <td>{student.rollNumber || 'N/A'}</td>
                  <td>{student.graduation?.branch || 'N/A'}</td>
                  <td>{student.graduation?.cgpa || 'N/A'}</td>
                  <td>{student.graduation?.college || 'N/A'}</td>
                  <td>
                    <button
                      className="btn-icon btn-view"
                      onClick={() => navigate(`/admin/students/${student._id}`)}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentList;