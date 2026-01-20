const Job = require("../models/Job");
const Application = require("../models/Application");
const Student = require("../models/Student");
const Policy = require("../models/Policy");
const User = require("../models/User");
const Resume = require('../models/Resume');
const fs = require("fs");
const ExcelJS = require('exceljs');

exports.createJob = async (req, res) => {
  try {
    // Handle file attachments if any
    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        attachments.push({
          filename: file.filename,
          path: file.path,
        });
      });
    }

    const jobData = {
      ...req.body,
      attachments,
      createdBy: req.user.id,
    };

    const job = await Job.create(jobData);

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    // Delete uploaded files if job creation fails
    if (req.files) {
      req.files.forEach((file) => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: "Error creating job",
      error: error.message,
    });
  }
};

exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Handle new file attachments
    if (req.files && req.files.length > 0) {
      const newAttachments = req.files.map((file) => ({
        filename: file.filename,
        path: file.path,
      }));

      req.body.attachments = [...(job.attachments || []), ...newAttachments];
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({
      success: false,
      message: "Error updating job",
      error: error.message,
    });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Delete associated files
    if (job.attachments && job.attachments.length > 0) {
      job.attachments.forEach((attachment) => {
        if (fs.existsSync(attachment.path)) {
          fs.unlinkSync(attachment.path);
        }
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting job",
      error: error.message,
    });
  }
};
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error('Get all jobs error:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching jobs",
      error: error.message,
    });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const applications = await Application.find({ job: req.params.id })
      .populate("student")
      .populate("user", "name email")
      .populate("resume")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching applications",
      error: error.message,
    });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, roundStatus, rejectionReason } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (status) {
      application.status = status;
    }

    if (roundStatus) {
      application.roundStatus = roundStatus;
    }

    if (rejectionReason) {
      application.rejectionReason = rejectionReason;
    }

    await application.save();

    res.status(200).json({
      success: true,
      message: "Application status updated",
      application,
    });
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({
      success: false,
      message: "Error updating application status",
      error: error.message,
    });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching students",
      error: error.message,
    });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const resumes = await Resume.find({ student: student._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      student: {
        ...student.toObject(),
        resumes,
      },
    });
  } catch (error) {
    console.error("Get student by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching student",
      error: error.message,
    });
  }
};

exports.getStats = async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: "Open" });
    const totalStudents = await Student.countDocuments();
    const totalApplications = await Application.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        totalJobs,
        activeJobs,
        totalStudents,
        totalApplications,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching stats",
      error: error.message,
    });
  }
};

exports.createPolicy = async (req, res) => {
  try {
    const policy = await Policy.findOneAndUpdate({ isActive: true }, req.body, {
      new: true,
      upsert: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Policy updated successfully",
      policy,
    });
  } catch (error) {
    console.error('Create policy error:', error);
    res.status(500).json({
      success: false,
      message: "Error updating policy",
      error: error.message,
    });
  }
};

exports.getPolicy = async (req, res) => {
  try {
    const policy = await Policy.findOne({ isActive: true });

    res.status(200).json({
      success: true,
      policy,
    });
  } catch (error) {
    console.error('Get policy error:', error);
    res.status(500).json({
      success: false,
      message: "Error fetching policy",
      error: error.message,
    });
  }
};

exports.downloadResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }

    if (!fs.existsSync(resume.path)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found',
      });
    }

    res.setHeader('Content-Type', resume.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${resume.originalName}"`);

    const fileStream = fs.createReadStream(resume.path);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Download resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading resume',
      error: error.message,
    });
  }
};

exports.viewResume = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }

    if (!fs.existsSync(resume.path)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found',
      });
    }

    res.setHeader('Content-Type', resume.mimetype);
    res.setHeader('Content-Disposition', `inline; filename="${resume.originalName}"`);

    const fileStream = fs.createReadStream(resume.path);
    fileStream.pipe(res);
  } catch (error) {
    console.error('View resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Error viewing resume',
      error: error.message,
    });
  }
};

exports.bulkUpdateApplicationStatus = async (req, res) => {
  try {
    const { applicationIds, status, sendEmail: shouldSendEmail } = req.body;

    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide application IDs',
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Please provide status',
      });
    }

    const result = await Application.updateMany(
      { _id: { $in: applicationIds } },
      { status }
    );

    if (shouldSendEmail) {
      const { sendEmail } = require('../utils/emailService');
      const applications = await Application.find({ _id: { $in: applicationIds } })
        .populate('user', 'name email')
        .populate('job', 'companyName title');

      for (const app of applications) {
        if (app.user && app.user.email) {
          await sendEmail(
            app.user.email,
            'applicationStatusChanged',
            [app.user.name, app.job, status]
          );
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} applications updated successfully`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('Bulk update error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating applications',
      error: error.message,
    });
  }
};

exports.sendBulkEmailToStudents = async (req, res) => {
  try {
    const { studentIds, subject, message, filters } = req.body;
    const { sendBulkEmails } = require('../utils/emailService');

    let students = [];

    if (studentIds && studentIds.length > 0) {
      students = await Student.find({ _id: { $in: studentIds } })
        .populate('user', 'name email');
    } else if (filters) {
      const query = {};
      
      if (filters.branches && filters.branches.length > 0) {
        query['graduation.branch'] = { $in: filters.branches };
      }
      
      if (filters.minCGPA) {
        query['graduation.cgpa'] = { $gte: filters.minCGPA };
      }
      
      if (filters.colleges && filters.colleges.length > 0) {
        query['graduation.collegeName'] = { $in: filters.colleges };
      }

      students = await Student.find(query).populate('user', 'name email');
    } else {
      students = await Student.find().populate('user', 'name email');
    }

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No students found matching criteria',
      });
    }

    const recipients = students
      .filter(s => s.user && s.user.email)
      .map(s => ({
        name: s.user.name,
        email: s.user.email,
      }));

    const results = await sendBulkEmails(
      recipients,
      'custom',
      { subject, message }
    );

    const successCount = results.filter(r => r.success).length;

    res.status(200).json({
      success: true,
      message: `Emails sent to ${successCount} out of ${recipients.length} students`,
      results,
    });
  } catch (error) {
    console.error('Bulk email error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending emails',
      error: error.message,
    });
  }
};

exports.exportStudentsToExcel = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Students');

    worksheet.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Branch', key: 'branch', width: 30 },
      { header: 'College', key: 'college', width: 20 },
      { header: 'CGPA', key: 'cgpa', width: 10 },
      { header: 'Current Arrears', key: 'currentArrears', width: 15 },
      { header: 'History Arrears', key: 'historyArrears', width: 15 },
      { header: '10th %', key: 'tenth', width: 10 },
      { header: '12th %', key: 'twelfth', width: 10 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Date of Birth', key: 'dob', width: 15 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF667EEA' },
    };
    worksheet.getRow(1).font = { color: { argb: 'FFFFFFFF' }, bold: true };

    students.forEach(student => {
      worksheet.addRow({
        name: student.user?.name || 'N/A',
        email: student.user?.email || 'N/A',
        phone: student.user?.phone || 'N/A',
        rollNumber: student.rollNumber || 'N/A',
        branch: student.graduation?.branch || 'N/A',
        college: student.graduation?.collegeName || 'N/A',
        cgpa: student.graduation?.cgpa || 'N/A',
        currentArrears: student.currentArrears || 0,
        historyArrears: student.historyArrears || 0,
        tenth: student.tenth?.percentage || 'N/A',
        twelfth: student.twelfth?.percentage || 'N/A',
        gender: student.gender || 'N/A',
        dob: student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A',
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=students_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting data',
      error: error.message,
    });
  }
};

exports.exportApplicationsToExcel = async (req, res) => {
  try {
    const { jobId } = req.query;
    
    const query = jobId ? { job: jobId } : {};
    
    const applications = await Application.find(query)
      .populate('user', 'name email phone')
      .populate('student')
      .populate('job', 'companyName title jobType category')
      .sort({ createdAt: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Applications');

    worksheet.columns = [
      { header: 'Student Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Company', key: 'company', width: 25 },
      { header: 'Position', key: 'position', width: 25 },
      { header: 'Job Type', key: 'jobType', width: 15 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'CGPA', key: 'cgpa', width: 10 },
      { header: 'Branch', key: 'branch', width: 30 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Applied Date', key: 'appliedDate', width: 15 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF667EEA' },
    };
    worksheet.getRow(1).font = { color: { argb: 'FFFFFFFF' }, bold: true };

    applications.forEach(app => {
      worksheet.addRow({
        name: app.user?.name || 'N/A',
        email: app.user?.email || 'N/A',
        phone: app.user?.phone || 'N/A',
        rollNumber: app.student?.rollNumber || 'N/A',
        company: app.job?.companyName || 'N/A',
        position: app.job?.title || 'N/A',
        jobType: app.job?.jobType || 'N/A',
        category: app.job?.category || 'N/A',
        cgpa: app.student?.graduation?.cgpa || 'N/A',
        branch: app.student?.graduation?.branch || 'N/A',
        status: app.status,
        appliedDate: new Date(app.createdAt).toLocaleDateString(),
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=applications_${Date.now()}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting data',
      error: error.message,
    });
  }
};

exports.getPlacementStatistics = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    
    const placedStudents = await Application.countDocuments({
      status: { $in: ['Selected', 'Offer Extended'] },
    });
    
    const placementRate = totalStudents > 0 
      ? ((placedStudents / totalStudents) * 100).toFixed(2) 
      : 0;

    const branchStats = await Application.aggregate([
      { $match: { status: { $in: ['Selected', 'Offer Extended'] } } },
      { $lookup: { from: 'students', localField: 'student', foreignField: '_id', as: 'studentData' } },
      { $unwind: '$studentData' },
      { $group: { _id: '$studentData.graduation.branch', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const collegeStats = await Application.aggregate([
      { $match: { status: { $in: ['Selected', 'Offer Extended'] } } },
      { $lookup: { from: 'students', localField: 'student', foreignField: '_id', as: 'studentData' } },
      { $unwind: '$studentData' },
      { $group: { _id: '$studentData.graduation.collegeName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const genderStats = await Application.aggregate([
      { $match: { status: { $in: ['Selected', 'Offer Extended'] } } },
      { $lookup: { from: 'students', localField: 'student', foreignField: '_id', as: 'studentData' } },
      { $unwind: '$studentData' },
      { $group: { _id: '$studentData.gender', count: { $sum: 1 } } },
    ]);

    const companyStats = await Application.aggregate([
      { $match: { status: { $in: ['Selected', 'Offer Extended'] } } },
      { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobData' } },
      { $unwind: '$jobData' },
      { $group: { 
          _id: '$jobData.companyName', 
          count: { $sum: 1 },
          avgPackage: { $avg: '$jobData.fullTimeCTC.min' },
          maxPackage: { $max: '$jobData.fullTimeCTC.max' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      statistics: {
        overall: {
          totalStudents,
          totalJobs,
          totalApplications,
          placedStudents,
          placementRate: parseFloat(placementRate),
        },
        byBranch: branchStats,
        byCollege: collegeStats,
        byGender: genderStats,
        byCompany: companyStats,
      },
    });
  } catch (error) {
    console.error('Statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message,
    });
  }
};

exports.getPlacementTrends = async (req, res) => {
  try {
    const { year } = req.query;
    
    const matchQuery = year 
      ? {
          createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        }
      : {};

    const monthlyTrends = await Application.aggregate([
      { $match: { ...matchQuery, status: { $in: ['Selected', 'Offer Extended'] } } },
      { $group: { 
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, 
          count: { $sum: 1 } 
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const categoryTrends = await Application.aggregate([
      { $match: matchQuery },
      { $lookup: { from: 'jobs', localField: 'job', foreignField: '_id', as: 'jobData' } },
      { $unwind: '$jobData' },
      { $group: {
          _id: '$jobData.category',
          applications: { $sum: 1 },
          selected: {
            $sum: { $cond: [{ $in: ['$status', ['Selected', 'Offer Extended']] }, 1, 0] }
          },
        }
      },
    ]);

    res.status(200).json({
      success: true,
      trends: {
        monthly: monthlyTrends,
        byCategory: categoryTrends,
      },
    });
  } catch (error) {
    console.error('Trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trends',
      error: error.message,
    });
  }
};