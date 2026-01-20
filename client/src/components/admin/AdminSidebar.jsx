import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaBriefcase,
  FaUsers,
  FaChartLine,
  FaSignOutAlt,
  FaBullhorn,
  FaTasks,
  FaEnvelope,
  FaFileAlt,
  FaBuilding,
} from 'react-icons/fa';
import '../../styles/Sidebar.css';

const AdminSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="admin-sidebar">
      <div className="sidebar-header">
        <h2>Admin Panel</h2>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/admin" end className="nav-item">
          <FaTachometerAlt />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/jobs" className="nav-item">
          <FaBriefcase />
          <span>Jobs</span>
        </NavLink>

        <NavLink to="/admin/students" className="nav-item">
          <FaUsers />
          <span>Students</span>
        </NavLink>

        <NavLink to="/admin/companies" className="nav-item">
          <FaBuilding />
          <span>Companies</span>
        </NavLink>

        <NavLink to="/admin/announcements" className="nav-item">
          <FaBullhorn />
          <span>Announcements</span>
        </NavLink>

        <div className="nav-section">
          <div className="nav-section-title">Bulk Operations</div>
          <NavLink to="/admin/bulk/applications" className="nav-item sub-item">
            <FaTasks />
            <span>Update Applications</span>
          </NavLink>
          <NavLink to="/admin/bulk/email" className="nav-item sub-item">
            <FaEnvelope />
            <span>Send Emails</span>
          </NavLink>
        </div>

        <NavLink to="/admin/reports" className="nav-item">
          <FaFileAlt />
          <span>Reports</span>
        </NavLink>

        <NavLink to="/admin/analytics" className="nav-item">
          <FaChartLine />
          <span>Analytics</span>
        </NavLink>

        <button onClick={handleLogout} className="nav-item logout-btn">
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebar;