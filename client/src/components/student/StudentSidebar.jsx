import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaBriefcase,
  FaFileAlt,
  FaUser,
  FaFileUpload,
  FaCalendar,
  FaFileContract,
  FaBullhorn, 
  FaSignOutAlt,
} from 'react-icons/fa';
import '../../styles/Sidebar.css';

const StudentSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Student Panel</h2>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/student" end className="nav-item">
          <FaTachometerAlt />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/student/jobs" className="nav-item">
          <FaBriefcase />
          <span>Jobs</span>
        </NavLink>

        <NavLink to="/student/applications" className="nav-item">
          <FaFileAlt />
          <span>My Applications</span>
        </NavLink>

        <NavLink to="/student/announcements" className="nav-item">
          <FaBullhorn />
          <span>Notices</span>
        </NavLink>

        <NavLink to="/student/profile" className="nav-item">
          <FaUser />
          <span>Profile</span>
        </NavLink>

        <NavLink to="/student/resume" className="nav-item">
          <FaFileUpload />
          <span>Resume</span>
        </NavLink>

        <NavLink to="/student/calendar" className="nav-item">
          <FaCalendar />
          <span>Calendar</span>
        </NavLink>

        <NavLink to="/student/policy" className="nav-item">
          <FaFileContract />
          <span>Policy</span>
        </NavLink>

        <button onClick={handleLogout} className="nav-item logout-btn">
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default StudentSidebar;