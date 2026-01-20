import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaBan, FaCheck, FaStar } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/CompanyList.css';

const CompanyList = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterBlacklisted, setFilterBlacklisted] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCompanies();
  }, [filterBlacklisted]);

  const fetchCompanies = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      let url = `${API_URL}/companies?limit=100`;
      
      if (filterBlacklisted !== 'all') {
        url += `&isBlacklisted=${filterBlacklisted}`;
      }
      
      const response = await axios.get(url);
      setCompanies(response.data.companies);
    } catch (error) {
      toast.error('Error fetching companies');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this company?')) {
      return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.delete(`${API_URL}/companies/${id}`);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Error deleting company');
      console.error(error);
    }
  };

  const handleToggleBlacklist = async (id, currentStatus) => {
    let reason = '';
    if (!currentStatus) {
      reason = prompt('Enter reason for blacklisting:');
      if (!reason) return;
    }

    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.patch(`${API_URL}/companies/${id}/blacklist`, { reason });
      toast.success(
        currentStatus ? 'Company removed from blacklist' : 'Company blacklisted'
      );
      fetchCompanies();
    } catch (error) {
      toast.error('Error updating blacklist status');
      console.error(error);
    }
  };

  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="company-list-container">
      <div className="company-header">
        <h1>Company Management</h1>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/admin/companies/create')}
        >
          <FaPlus /> Add Company
        </button>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select
          value={filterBlacklisted}
          onChange={(e) => setFilterBlacklisted(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Companies</option>
          <option value="false">Active Only</option>
          <option value="true">Blacklisted Only</option>
        </select>
      </div>

      {filteredCompanies.length === 0 ? (
        <div className="no-companies">
          <p>No companies found</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/admin/companies/create')}
          >
            Add First Company
          </button>
        </div>
      ) : (
        <div className="companies-grid">
          {filteredCompanies.map((company) => (
            <div
              key={company._id}
              className={`company-card ${company.isBlacklisted ? 'blacklisted' : ''}`}
            >
              <div className="company-card-header">
                <div className="company-info">
                  {company.logo ? (
                    <img src={company.logo} alt={company.name} className="company-logo" />
                  ) : (
                    <div className="company-logo-placeholder">
                      {company.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3>{company.name}</h3>
                    {company.industry && (
                      <span className="company-industry">{company.industry}</span>
                    )}
                  </div>
                </div>
                {company.isBlacklisted && (
                  <span className="blacklist-badge">
                    <FaBan /> Blacklisted
                  </span>
                )}
              </div>

              {company.description && (
                <p className="company-description">
                  {company.description.substring(0, 120)}...
                </p>
              )}

              <div className="company-stats">
                <div className="stat-item">
                  <strong>Total Hires:</strong> {company.totalHires || 0}
                </div>
                <div className="stat-item">
                  <strong>Visits:</strong> {company.visitHistory?.length || 0}
                </div>
                {company.averageRating > 0 && (
                  <div className="stat-item">
                    <FaStar className="star-icon" />
                    <strong>{company.averageRating.toFixed(1)}</strong>
                    <span>({company.ratings?.length || 0} reviews)</span>
                  </div>
                )}
              </div>

              {company.lastVisitDate && (
                <div className="last-visit">
                  Last Visit: {new Date(company.lastVisitDate).toLocaleDateString()}
                </div>
              )}

              {company.isBlacklisted && company.blacklistReason && (
                <div className="blacklist-reason">
                  <strong>Reason:</strong> {company.blacklistReason}
                </div>
              )}

              <div className="company-actions">
                <button
                  className="btn-icon btn-view"
                  onClick={() => navigate(`/admin/companies/${company._id}`)}
                  title="View Details"
                >
                  View Details
                </button>
                <button
                  className="btn-icon btn-edit"
                  onClick={() => navigate(`/admin/companies/${company._id}/edit`)}
                  title="Edit"
                >
                  <FaEdit />
                </button>
                <button
                  className={`btn-icon ${
                    company.isBlacklisted ? 'btn-unblock' : 'btn-block'
                  }`}
                  onClick={() =>
                    handleToggleBlacklist(company._id, company.isBlacklisted)
                  }
                  title={company.isBlacklisted ? 'Remove from Blacklist' : 'Blacklist'}
                >
                  {company.isBlacklisted ? <FaCheck /> : <FaBan />}
                </button>
                <button
                  className="btn-icon btn-delete"
                  onClick={() => handleDelete(company._id)}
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

export default CompanyList;