import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import JobCard from './JobCard';
import Loader from '../../common/Loader';
import '../../../styles/JobList.css';

const JobList = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(`${API_URL}/jobs`);
      setJobs(response.data.jobs);
    } catch (error) {
      toast.error('Error fetching jobs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter(job => {
    if (filter === 'all') return true;
    return job.category === filter;
  });

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="job-list-container">
      <div className="job-list-header">
        <h1>Available Jobs</h1>
        <div className="job-filters">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All Jobs
          </button>
          <button
            className={filter === 'Core' ? 'active' : ''}
            onClick={() => setFilter('Core')}
          >
            Core
          </button>
          <button
            className={filter === 'IT Services' ? 'active' : ''}
            onClick={() => setFilter('IT Services')}
          >
            IT Services
          </button>
          <button
            className={filter === 'Dream' ? 'active' : ''}
            onClick={() => setFilter('Dream')}
          >
            Dream
          </button>
          <button
            className={filter === 'Marquee' ? 'active' : ''}
            onClick={() => setFilter('Marquee')}
          >
            Marquee
          </button>
        </div>
      </div>

      <div className="job-list-grid">
        {filteredJobs.length === 0 ? (
          <div className="no-jobs">
            <p>No jobs available at the moment</p>
          </div>
        ) : (
          filteredJobs.map((job) => (
            <JobCard key={job._id} job={job} onClick={() => navigate(`/student/jobs/${job._id}`)} />
          ))
        )}
      </div>
    </div>
  );
};

export default JobList;