import React from 'react';
import { FaMapMarkerAlt, FaBriefcase, FaCalendar } from 'react-icons/fa';
import '../../../styles/JobCard.css';

const JobCard = ({ job, onClick }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatSalary = (ctc) => {
    if (ctc.min === ctc.max) {
      return `₹${(ctc.min / 100000).toFixed(1)} LPA`;
    }
    return `₹${(ctc.min / 100000).toFixed(1)} - ${(ctc.max / 100000).toFixed(1)} LPA`;
  };

  return (
    <div className="job-card" onClick={onClick}>
      <div className="job-card-header">
        <h3>{job.companyName}</h3>
        <span className={`job-badge ${job.category?.toLowerCase()}`}>
          {job.category}
        </span>
      </div>

      <h4 className="job-title">{job.title}</h4>

      <div className="job-info">
        <div className="job-info-item">
          <FaBriefcase />
          <span>{job.jobType}</span>
        </div>
        {job.location && (
          <div className="job-info-item">
            <FaMapMarkerAlt />
            <span>{job.location}</span>
          </div>
        )}
        <div className="job-info-item">
          <FaCalendar />
          <span>Apply by {formatDate(job.applyBy)}</span>
        </div>
      </div>

      {job.fullTimeCTC && (
        <div className="job-salary">
          <strong>CTC:</strong> {formatSalary(job.fullTimeCTC)}
        </div>
      )}

      <button className="job-view-btn">View Details</button>
    </div>
  );
};

export default JobCard;