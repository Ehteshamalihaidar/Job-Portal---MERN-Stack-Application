const Application = require('../models/Application');
const Job = require('../models/Job');
const Student = require('../models/Student');
const Resume = require('../models/Resume');
const { sendEmail } = require('../utils/emailService');


exports.applyForJob = async (req, res) => {
  try {
    const { resumeId, answers } = req.body || {};
    const jobId = req.params.jobId;

    console.log('Apply for job request:', { jobId, resumeId, userId: req.user.id });

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Get student profile
    const student = await Student.findOne({ user: req.user.id });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      user: req.user.id,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
    }

    // Get resume - use provided resumeId or student's default resume
    let resume = null;
    if (resumeId) {
      resume = await Resume.findById(resumeId);
      if (!resume || resume.student.toString() !== student._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid resume',
        });
      }
    } else if (student.defaultResume) {
      // Use default resume
      resume = await Resume.findById(student.defaultResume);
    } else {
      // No resume available
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume before applying',
      });
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      user: req.user.id,
      student: student._id,
      resume: resume._id,
      answers: answers || [],
      status: 'Applied',
    });

    console.log('Application created successfully:', application._id);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    console.error('Apply error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message,
    });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate('job')
      .populate('resume')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications',
      error: error.message,
    });
  }
};

exports.getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('user', 'name email')
      .populate('student')
      .populate('resume');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check if user owns this application
    if (application.user._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application',
      });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching application',
      error: error.message,
    });
  }
};

exports.withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check if user owns this application
    if (application.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to withdraw this application',
      });
    }

    // Only allow withdrawal if status is 'Applied'
    if (application.status !== 'Applied') {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw application at this stage',
      });
    }

    await Application.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully',
    });
  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      message: 'Error withdrawing application',
      error: error.message,
    });
  }
};
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('user', 'name email')
      .populate('job', 'companyName title');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const oldStatus = application.status;
    application.status = status;
    await application.save();

    // Send email notification
    if (application.user && application.user.email && oldStatus !== status) {
      sendEmail(
        application.user.email,
        'applicationStatusChanged',
        [application.user.name, application.job, status]
      ).catch(err => console.error('Email notification error:', err));
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      application,
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating application status',
      error: error.message,
    });
  }
};