const express = require('express');
const router = express.Router();
const {
  createJob,
  updateJob,
  deleteJob,
  getAllJobs,
  getJobApplications,
  updateApplicationStatus,
  getAllStudents,
  getStudentById,
  getStats,
  createPolicy,
  getPolicy,
  downloadResume,
  viewResume,
  bulkUpdateApplicationStatus,
  sendBulkEmailToStudents,
  exportStudentsToExcel,
  exportApplicationsToExcel,
  getPlacementStatistics,
  getPlacementTrends,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);
router.use(authorize('admin'));

// Job routes
router.post('/jobs', createJob);
router.put('/jobs/:id', updateJob);
router.delete('/jobs/:id', deleteJob);
router.get('/jobs', getAllJobs);
router.get('/jobs/:id/applications', getJobApplications);

// Application routes
router.get('/applications', async (req, res) => {
  try {
    const Application = require('../models/Application');
    const { jobId, status } = req.query;
    
    const filter = {};
    if (jobId) filter.job = jobId;
    if (status) filter.status = status;

    const applications = await Application.find(filter)
      .populate('user', 'name email')
      .populate('job', 'title companyName')
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
router.put('/applications/:id/status', updateApplicationStatus);
router.put('/applications/bulk-update', bulkUpdateApplicationStatus);


// Student routes
router.get('/students/export', exportStudentsToExcel); 
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById); 
router.post('/students/bulk-email', sendBulkEmailToStudents);

// Export routes
router.get('/applications/export', exportApplicationsToExcel);

// Resume routes
router.get('/resume/:id/download', downloadResume);
router.get('/resume/:id/view', viewResume);

// Stats & Reports
router.get('/stats', getStats);
router.get('/reports/statistics', getPlacementStatistics);
router.get('/reports/trends', getPlacementTrends);

// Policy routes
router.post('/policy', createPolicy);
router.get('/policy', getPolicy);

router.post('/test-email', async (req, res) => {
  try {
    const { sendEmail } = require('../utils/emailService'); 
    await sendEmail(
      req.body.to || 'ehteshamalihaidar43@gmail.com',
      'custom', 
      { 
        studentName: 'Admin',
        subject: 'Test Email from Job Portal',
        message: '<h1>Test Email</h1><p>If you receive this, email configuration is working!</p>'
      }
    );
    
    res.json({ message: 'Test email sent! Check your inbox.' });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;