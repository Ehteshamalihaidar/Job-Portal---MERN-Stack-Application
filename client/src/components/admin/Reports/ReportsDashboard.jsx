import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { FaDownload, FaChartBar, FaFileExcel } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Loader from '../../common/Loader';
import '../../../styles/ReportsDashboard.css';

const ReportsDashboard = () => {
  const [statistics, setStatistics] = useState(null);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a'];

  const fetchStatistics = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/reports/statistics`);
      setStatistics(response.data.statistics);
    } catch (error) {
      toast.error('Error fetching statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrends = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${API_URL}/admin/reports/trends?year=${selectedYear}`
      );
      setTrends(response.data.trends);
    } catch (error) {
      console.error('Error fetching trends:', error);
    }
  }, [selectedYear]);

  useEffect(() => {
    fetchStatistics();
    fetchTrends();
  }, [fetchTrends]);

  const handleExportStudents = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      toast.info('Preparing export...');
      
      const response = await axios.get(`${API_URL}/admin/students/export`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `students_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Students exported successfully!');
    } catch (error) {
      console.error('Export students error:', error);
      toast.error(error.response?.data?.message || 'Failed to export students');
    }
  };

  const handleExportApplications = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/admin/applications/export`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `applications_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('Applications data exported successfully!');
    } catch (error) {
      toast.error('Error exporting applications data');
      console.error(error);
    }
  };

  const handleExportPDF = () => {
    if (!statistics) return;

    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setTextColor(102, 126, 234);
    doc.text('Placement Statistics Report', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Overall Statistics', 14, 40);

    const overallData = [
      ['Total Students', statistics.overall.totalStudents],
      ['Total Jobs', statistics.overall.totalJobs],
      ['Total Applications', statistics.overall.totalApplications],
      ['Placed Students', statistics.overall.placedStudents],
      ['Placement Rate', `${statistics.overall.placementRate}%`],
    ];

    autoTable(doc, {
      startY: 45,
      head: [['Metric', 'Value']],
      body: overallData,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] },
    });

    if (statistics.byBranch && statistics.byBranch.length > 0) {
      doc.setFontSize(14);
      doc.text('Branch-wise Placements', 14, doc.lastAutoTable.finalY + 15);

      const branchData = statistics.byBranch.map(item => [
        item._id || 'Not Specified',
        item.count,
      ]);

      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 20,
        head: [['Branch', 'Placements']],
        body: branchData,
        theme: 'striped',
        headStyles: { fillColor: [102, 126, 234] },
      });
    }

    if (statistics.byCompany && statistics.byCompany.length > 0) {
      doc.addPage();
      doc.setFontSize(14);
      doc.text('Top Companies', 14, 20);

      const companyData = statistics.byCompany.map(item => [
        item._id,
        item.count,
        item.avgPackage ? `₹${(item.avgPackage / 100000).toFixed(2)}L` : 'N/A',
        item.maxPackage ? `₹${(item.maxPackage / 100000).toFixed(2)}L` : 'N/A',
      ]);

      autoTable(doc, {
        startY: 25,
        head: [['Company', 'Hires', 'Avg Package', 'Max Package']],
        body: companyData,
        theme: 'striped',
        headStyles: { fillColor: [102, 126, 234] },
      });
    }

    doc.save(`placement_report_${Date.now()}.pdf`);
    toast.success('PDF report generated successfully!');
  };

  if (loading) {
    return <Loader />;
  }

  if (!statistics) {
    return (
      <div className="no-data">
        <p>No statistics available</p>
      </div>
    );
  }

  const branchData = statistics.byBranch?.map(item => ({
    name: item._id || 'Not Specified',
    placements: item.count,
  })) || [];

  const genderData = statistics.byGender?.map(item => ({
    name: item._id || 'Not Specified',
    value: item.count,
  })) || [];

  const companyData = statistics.byCompany?.slice(0, 10).map(item => ({
    name: item._id,
    hires: item.count,
    avgPackage: item.avgPackage ? (item.avgPackage / 100000).toFixed(2) : 0,
  })) || [];

  const monthlyData = trends?.monthly?.map(item => ({
    month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
    placements: item.count,
  })) || [];

  const categoryData = trends?.byCategory?.map(item => ({
    name: item._id,
    applications: item.applications,
    selected: item.selected,
    successRate: ((item.selected / item.applications) * 100).toFixed(1),
  })) || [];

  return (
    <div className="reports-dashboard">
      <div className="reports-header">
        <h1>
          <FaChartBar /> Placement Reports & Analytics
        </h1>
        <div className="export-buttons">
          <button className="btn btn-success" onClick={handleExportStudents}>
            <FaFileExcel /> Export Students
          </button>
          <button className="btn btn-success" onClick={handleExportApplications}>
            <FaFileExcel /> Export Applications
          </button>
          <button className="btn btn-primary" onClick={handleExportPDF}>
            <FaDownload /> Download PDF Report
          </button>
        </div>
      </div>

      {/* Overall Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#667eea' }}>
            👥
          </div>
          <div className="stat-info">
            <h3>{statistics.overall.totalStudents}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#43e97b' }}>
            💼
          </div>
          <div className="stat-info">
            <h3>{statistics.overall.totalJobs}</h3>
            <p>Total Jobs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fa709a' }}>
            📄
          </div>
          <div className="stat-info">
            <h3>{statistics.overall.totalApplications}</h3>
            <p>Total Applications</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#4facfe' }}>
            ✅
          </div>
          <div className="stat-info">
            <h3>{statistics.overall.placedStudents}</h3>
            <p>Placed Students</p>
          </div>
        </div>

        <div className="stat-card highlight">
          <div className="stat-icon" style={{ background: '#f093fb' }}>
            📊
          </div>
          <div className="stat-info">
            <h3>{statistics.overall.placementRate}%</h3>
            <p>Placement Rate</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {branchData.length > 0 && (
          <div className="chart-card">
            <h2>Branch-wise Placements</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="placements" fill="#667eea" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {genderData.length > 0 && (
          <div className="chart-card">
            <h2>Gender Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {companyData.length > 0 && (
          <div className="chart-card full-width">
            <h2>Top 10 Companies by Hiring</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={companyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="hires" fill="#43e97b" name="Number of Hires" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {monthlyData.length > 0 && (
          <div className="chart-card full-width">
            <div className="chart-header">
              <h2>Monthly Placement Trends</h2>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="year-selector"
              >
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="placements"
                  stroke="#667eea"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {categoryData.length > 0 && (
          <div className="chart-card full-width">
            <h2>Job Category Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="applications" fill="#fa709a" name="Applications" />
                <Bar dataKey="selected" fill="#43e97b" name="Selected" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Detailed Tables */}
      <div className="tables-section">
        {statistics.byBranch && statistics.byBranch.length > 0 && (
          <div className="table-card">
            <h2>Branch-wise Detailed Statistics</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Placements</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {statistics.byBranch.map((item, index) => (
                  <tr key={index}>
                    <td>{item._id || 'Not Specified'}</td>
                    <td>{item.count}</td>
                    <td>
                      {statistics.overall.placedStudents > 0
                        ? ((item.count / statistics.overall.placedStudents) * 100).toFixed(1)
                        : 0}
                      %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {statistics.byCollege && statistics.byCollege.length > 0 && (
          <div className="table-card">
            <h2>College-wise Statistics</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>College</th>
                  <th>Placements</th>
                </tr>
              </thead>
              <tbody>
                {statistics.byCollege.map((item, index) => (
                  <tr key={index}>
                    <td>{item._id || 'Not Specified'}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {statistics.byCompany && statistics.byCompany.length > 0 && (
          <div className="table-card full-width">
            <h2>Company-wise Hiring Details</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Total Hires</th>
                  <th>Average Package</th>
                  <th>Maximum Package</th>
                </tr>
              </thead>
              <tbody>
                {statistics.byCompany.map((item, index) => (
                  <tr key={index}>
                    <td>{item._id}</td>
                    <td>{item.count}</td>
                    <td>
                      {item.avgPackage
                        ? `₹${(item.avgPackage / 100000).toFixed(2)} LPA`
                        : 'N/A'}
                    </td>
                    <td>
                      {item.maxPackage
                        ? `₹${(item.maxPackage / 100000).toFixed(2)} LPA`
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsDashboard;