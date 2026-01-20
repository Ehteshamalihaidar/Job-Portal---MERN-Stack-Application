import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const JobContext = createContext();

export const useJob = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJob must be used within a JobProvider');
  }
  return context;
};

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const getJobs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/jobs`);
      setJobs(response.data.jobs);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Error fetching jobs';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getJobById = async (id) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/jobs/${id}`);
      return response.data.job;
    } catch (error) {
      const message = error.response?.data?.message || 'Error fetching job';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const applyForJob = async (jobId, resumeId = null, answers = []) => {
    setLoading(true);
    try {
      const payload = {};
      
      if (resumeId) {
        payload.resumeId = resumeId;
      }
      
      if (answers && answers.length > 0) {
        payload.answers = answers;
      }
      
      const response = await axios.post(`${API_URL}/applications/apply/${jobId}`, payload);
      toast.success('Application submitted successfully!');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Error submitting application';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getMyApplications = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/applications/my-applications`);
      return response.data.applications;
    } catch (error) {
      const message = error.response?.data?.message || 'Error fetching applications';
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    jobs,
    loading,
    getJobs,
    getJobById,
    applyForJob,
    getMyApplications,
  };

  return <JobContext.Provider value={value}>{children}</JobContext.Provider>;
};