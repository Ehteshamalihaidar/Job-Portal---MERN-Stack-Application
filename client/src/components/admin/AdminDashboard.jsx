import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import DashboardHome from './DashboardHome';
import JobManagement from './Jobs/JobManagement';
import CreateJob from './Jobs/CreateJob';
import EditJob from './Jobs/EditJob';
import ApplicationReview from './Jobs/ApplicationReview';
import StudentList from './Students/StudentList';
import StudentDetails from './Students/StudentDetails';
import Analytics from './Analytics/Analytics';

import AnnouncementList from './Announcements/AnnouncementList';
import CreateAnnouncement from './Announcements/CreateAnnouncement';
import AnnouncementEdit from './Announcements/AnnouncementEdit'; 
import BulkApplicationUpdate from './BulkOperations/BulkApplicationUpdate';
import BulkEmailSender from './BulkOperations/BulkEmailSender';
import ReportsDashboard from './Reports/ReportsDashboard';
import CompanyList from './Companies/CompanyList';
import CreateCompany from './Companies/CreateCompany';

import '../../styles/AdminDashboard.css';

const AdminDashboard = () => {
  return (
    <div className="admin-dashboard">
      <AdminSidebar />
      <div className="admin-content">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          
          {/* Job Routes */}
          <Route path="/jobs" element={<JobManagement />} />
          <Route path="/jobs/create" element={<CreateJob />} />
          <Route path="/jobs/:id/edit" element={<EditJob />} />
          <Route path="/jobs/:id/applications" element={<ApplicationReview />} />
          
          {/* Student Routes */}
          <Route path="/students" element={<StudentList />} />
          <Route path="/students/:id" element={<StudentDetails />} />
          
          {/* Analytics */}
          <Route path="/analytics" element={<Analytics />} />
          
          {/* Announcements */}
          <Route path="/announcements" element={<AnnouncementList />} />
          <Route path="/announcements/create" element={<CreateAnnouncement />} />
          <Route path="/announcements/:id/edit" element={<AnnouncementEdit />} />
          
          {/* Bulk Operations */}
          <Route path="/bulk/applications" element={<BulkApplicationUpdate />} />
          <Route path="/bulk/email" element={<BulkEmailSender />} />
          
          {/* Reports */}
          <Route path="/reports" element={<ReportsDashboard />} />
          
          {/* Companies */}
          <Route path="/companies" element={<CompanyList />} />
          <Route path="/companies/create" element={<CreateCompany />} />
          
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;