const Job = require('../models/Job');
const Student = require('../models/Student');
const { sendBulkEmails } = require('../utils/emailService');

exports.getJobs = async (req, res) => {
  try {
    // Get all open jobs
    const jobs = await Job.find({ status: 'Open' }).sort({ createdAt: -1 });

    // console.log('Found jobs:', jobs.length); 

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs: jobs,
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message,
    });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message,
    });
  }
};
// Helper function to check eligibility
const checkEligibility = (job, student) => {
  const eligibility = job.eligibility;

  // Check CGPA
  if (
    eligibility.minCGPA &&
    student.graduation.cgpa < eligibility.minCGPA
  ) {
    return false;
  }

  // Check arrears
  if (
    eligibility.maxCurrentArrears !== undefined &&
    student.currentArrears > eligibility.maxCurrentArrears
  ) {
    return false;
  }

  if (
    eligibility.maxHistoryArrears !== undefined &&
    student.historyArrears > eligibility.maxHistoryArrears
  ) {
    return false;
  }

  // Check passed out year
  if (
    eligibility.passedOutYears &&
    eligibility.passedOutYears.length > 0 &&
    !eligibility.passedOutYears.includes(student.graduation.passedOutYear)
  ) {
    return false;
  }

  // Check branch
  if (
    eligibility.branches &&
    eligibility.branches.length > 0 &&
    !eligibility.branches.includes(student.graduation.branch)
  ) {
    return false;
  }

  // Check gender
  if (
    eligibility.gender &&
    eligibility.gender !== 'BOTH' &&
    eligibility.gender !== '' &&
    student.gender !== eligibility.gender
  ) {
    return false;
  }

  return true;
};

exports.createJob = async (req, res) => {
  try {
    const job = await Job.create(req.body);

    // Send email notifications to eligible students
    try {
      let query = {};
      
      // Filter by eligibility criteria
      if (job.eligibility) {
        if (job.eligibility.minCGPA) {
          query['graduation.cgpa'] = { $gte: job.eligibility.minCGPA };
        }
        
        if (job.eligibility.maxCurrentArrears !== undefined) {
          query.currentArrears = { $lte: job.eligibility.maxCurrentArrears };
        }
        
        if (job.eligibility.branches && job.eligibility.branches.length > 0) {
          query['graduation.branch'] = { $in: job.eligibility.branches };
        }
        
        if (job.eligibility.colleges && job.eligibility.colleges.length > 0) {
          query['graduation.collegeName'] = { $in: job.eligibility.colleges };
        }
      }

      const eligibleStudents = await Student.find(query)
        .populate('user', 'name email')
        .limit(500); // Limit to prevent overwhelming email server

      const recipients = eligibleStudents
        .filter(s => s.user && s.user.email)
        .map(s => ({
          name: s.user.name,
          email: s.user.email,
        }));

      if (recipients.length > 0) {
        // Send emails asynchronously
        sendBulkEmails(recipients, 'jobPosted', [job]).catch(err => 
          console.error('Email notification error:', err)
        );
      }
    } catch (emailError) {
      console.error('Email notification error:', emailError);
      // Don't fail job creation if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job,
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating job',
      error: error.message,
    });
  }
};

module.exports.checkEligibility = checkEligibility;