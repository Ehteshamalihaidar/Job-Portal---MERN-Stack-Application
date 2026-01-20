import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaMapMarkerAlt, FaBriefcase, FaCalendar, FaMoneyBillWave } from 'react-icons/fa';
import Loader from '../../common/Loader';
import '../../../styles/JobDetails.css';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [isEligible, setIsEligible] = useState(true);
  const [eligibilityMessage, setEligibilityMessage] = useState('');

  const checkEligibility = useCallback((student, currentJob) => {
    if (!student) {
      setIsEligible(false);
      setEligibilityMessage('Please complete your profile before applying');
      return;
    }

    // Check if profile is complete
    if (!student.graduation || !student.graduation.cgpa) {
      setIsEligible(false);
      setEligibilityMessage('Please complete your academic profile and add CGPA before applying');
      return;
    }

    // If job has eligibility criteria, check them
    if (currentJob && currentJob.eligibility) {
      const eligibility = currentJob.eligibility;

      // Check CGPA
      if (eligibility.minCGPA && student.graduation.cgpa < eligibility.minCGPA) {
        setIsEligible(false);
        setEligibilityMessage(`Minimum CGPA required: ${eligibility.minCGPA}. Your CGPA: ${student.graduation.cgpa}`);
        return;
      }

      // Check current arrears
      if (eligibility.maxCurrentArrears !== undefined && student.currentArrears > eligibility.maxCurrentArrears) {
        setIsEligible(false);
        setEligibilityMessage(`Maximum current arrears allowed: ${eligibility.maxCurrentArrears}. You have: ${student.currentArrears}`);
        return;
      }

      // Check history arrears
      if (eligibility.maxHistoryArrears !== undefined && student.historyArrears > eligibility.maxHistoryArrears) {
        setIsEligible(false);
        setEligibilityMessage(`Maximum history arrears allowed: ${eligibility.maxHistoryArrears}. You have: ${student.historyArrears}`);
        return;
      }

      // Check branch
      if (eligibility.branches && eligibility.branches.length > 0) {
        if (!student.graduation.branch || !eligibility.branches.includes(student.graduation.branch)) {
          setIsEligible(false);
          setEligibilityMessage(`This job is only for: ${eligibility.branches.join(', ')}`);
          return;
        }
      }

      // Check gender
      if (eligibility.gender && eligibility.gender !== 'BOTH' && student.gender) {
        if (student.gender !== eligibility.gender) {
          setIsEligible(false);
          setEligibilityMessage(`This job is only for: ${eligibility.gender}`);
          return;
        }
      }
    }

    setIsEligible(true);
    setEligibilityMessage('');
  }, []);

  const fetchJobDetails = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs/${id}`);
      setJob(response.data.job);
      return response.data.job;
    } catch (error) {
      toast.error('Error fetching job details');
      console.error(error);
      return null;
    }
  }, [id]);

  const fetchStudentProfile = useCallback(async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/student/profile`);
      return response.data.student;
    } catch (error) {
      console.error('Error fetching student profile:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [jobData, studentData] = await Promise.all([
        fetchJobDetails(),
        fetchStudentProfile()
      ]);
      
      if (jobData && studentData) {
        checkEligibility(studentData, jobData);
      }
      
      setLoading(false);
    };

    fetchData();
  }, [id, fetchJobDetails, fetchStudentProfile, checkEligibility]);

  const handleApply = async () => {
    if (!isEligible) {
      toast.error(eligibilityMessage);
      return;
    }

    setApplying(true);
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      await axios.post(`${API_URL}/applications/apply/${id}`, {});
      toast.success('Application submitted successfully!');
      navigate('/student/applications');
    } catch (error) {
      const message = error.response?.data?.message || 'Error submitting application';
      toast.error(message);
      console.error('Apply error:', error);
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  if (!job) {
    return (
      <div className="job-details-container">
        <button className="btn-back" onClick={() => navigate('/student/jobs')}>
          ← Back to Jobs
        </button>
        <div className="no-job">
          <h2>Job not found</h2>
          <p>The job you're looking for doesn't exist or has been removed.</p>
        </div>
      </div>
    );
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="job-details-container">
      <button className="btn-back" onClick={() => navigate('/student/jobs')}>
        ← Back to Jobs
      </button>

      <div className="job-details-header">
        <div>
          <h1>{job.companyName}</h1>
          <h2>{job.title}</h2>
        </div>
        <span className={`job-badge-large ${job.category?.toLowerCase()}`}>
          {job.category}
        </span>
      </div>

      {!isEligible && (
        <div className="eligibility-warning">
          <strong>⚠️ Not Eligible:</strong> {eligibilityMessage}
        </div>
      )}

      <div className="job-details-info">
        <div className="info-item">
          <FaBriefcase />
          <div>
            <strong>Job Type</strong>
            <p>{job.jobType}</p>
          </div>
        </div>
        {job.location && (
          <div className="info-item">
            <FaMapMarkerAlt />
            <div>
              <strong>Location</strong>
              <p>{job.location}</p>
            </div>
          </div>
        )}
        <div className="info-item">
          <FaCalendar />
          <div>
            <strong>Apply By</strong>
            <p>{formatDate(job.applyBy)}</p>
          </div>
        </div>
        {job.dateOfVisit && (
          <div className="info-item">
            <FaCalendar />
            <div>
              <strong>Date of Visit</strong>
              <p>{formatDate(job.dateOfVisit)}</p>
            </div>
          </div>
        )}
        {job.fullTimeCTC && (
          <div className="info-item">
            <FaMoneyBillWave />
            <div>
              <strong>CTC</strong>
              <p>₹{(job.fullTimeCTC.min / 100000).toFixed(1)} - {(job.fullTimeCTC.max / 100000).toFixed(1)} LPA</p>
            </div>
          </div>
        )}
        {job.internshipStipend && (
          <div className="info-item">
            <FaMoneyBillWave />
            <div>
              <strong>Stipend</strong>
              <p>₹{job.internshipStipend.toLocaleString()}/month</p>
            </div>
          </div>
        )}
      </div>

      {job.description && (
        <div className="job-section">
          <h3>Job Description</h3>
          <p>{job.description}</p>
        </div>
      )}

      {job.eligibility && (
        <div className="job-section">
          <h3>Eligibility Criteria</h3>
          <ul>
            {job.eligibility.minCGPA && <li>Minimum CGPA: {job.eligibility.minCGPA}</li>}
            {job.eligibility.maxCurrentArrears !== undefined && (
              <li>Maximum Current Arrears: {job.eligibility.maxCurrentArrears}</li>
            )}
            {job.eligibility.maxHistoryArrears !== undefined && (
              <li>Maximum History Arrears: {job.eligibility.maxHistoryArrears}</li>
            )}
            {job.eligibility.branches && job.eligibility.branches.length > 0 && (
              <li>Branches: {job.eligibility.branches.join(', ')}</li>
            )}
            {job.eligibility.gender && job.eligibility.gender !== 'BOTH' && (
              <li>Gender: {job.eligibility.gender}</li>
            )}
          </ul>
        </div>
      )}

      <div className="job-actions">
        <button
          className="btn btn-primary btn-apply"
          onClick={handleApply}
          disabled={applying || !isEligible}
        >
          {applying ? 'Applying...' : isEligible ? 'Apply Now' : 'Not Eligible'}
        </button>
      </div>
    </div>
  );
};

export default JobDetails;