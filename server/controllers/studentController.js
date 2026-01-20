const Student = require('../models/Student');
const Resume = require('../models/Resume');
const fs = require('fs');
const path = require('path');

exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id })
      .populate('user', 'name email phone')
      .populate('defaultResume');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Update student profile
    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      student: updatedStudent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message,
    });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    console.log('Upload resume request received');
    console.log('File:', req.file);
    console.log('User:', req.user.id);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      // Delete uploaded file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      return res.status(404).json({
        success: false,
        message: 'Student profile not found. Please complete your profile first.',
      });
    }

    const resume = await Resume.create({
      student: student._id,
      user: req.user.id, 
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });

    // Set as default if it's the first resume
    if (!student.defaultResume) {
      student.defaultResume = resume._id;
      await student.save();
    }

    console.log('Resume created successfully:', resume._id);

    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      resume,
    });
  } catch (error) {
    console.error('Upload resume error:', error);
    
    // Delete the file if there was an error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading resume',
      error: error.message,
    });
  }
};

exports.getResumes = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const resumes = await Resume.find({ student: student._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching resumes',
      error: error.message,
    });
  }
};

exports.setDefaultResume = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }

    // Check if resume belongs to student
    if (resume.student.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    // Update all resumes to not default
    await Resume.updateMany({ student: student._id }, { isDefault: false });

    // Set this resume as default
    resume.isDefault = true;
    await resume.save();

    // Update student's default resume
    student.defaultResume = resume._id;
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Default resume updated',
      resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error setting default resume',
      error: error.message,
    });
  }
};

exports.deleteResume = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const resume = await Resume.findById(req.params.id);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found',
      });
    }

    // Check if resume belongs to student
    if (resume.student.toString() !== student._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(resume.path)) {
      fs.unlinkSync(resume.path);
    }

    // If this was the default resume, unset it
    if (student.defaultResume?.toString() === resume._id.toString()) {
      student.defaultResume = null;
      await student.save();

      // Set another resume as default if available
      const otherResume = await Resume.findOne({
        student: student._id,
        _id: { $ne: resume._id },
      });

      if (otherResume) {
        otherResume.isDefault = true;
        await otherResume.save();
        student.defaultResume = otherResume._id;
        await student.save();
      }
    }

    // Delete resume record
    await Resume.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting resume',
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

    // Check if file exists
    if (!fs.existsSync(resume.path)) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    // Send file
    res.download(resume.path, resume.originalName);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error downloading resume',
      error: error.message,
    });
  }
};