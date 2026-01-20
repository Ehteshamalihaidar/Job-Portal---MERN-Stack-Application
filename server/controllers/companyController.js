const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

const createCompany = async (req, res) => {
  try {
    const company = await Company.create({
      ...req.body,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      company,
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({
      success: false,
      message: error.code === 11000 ? 'Company already exists' : 'Error creating company',
      error: error.message,
    });
  }
};

const getCompanies = async (req, res) => {
  try {
    const { search, isBlacklisted, page = 1, limit = 10 } = req.query;

    const query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (isBlacklisted !== undefined) {
      query.isBlacklisted = isBlacklisted === 'true';
    }

    const companies = await Company.find(query)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Company.countDocuments(query);

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      companies,
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching companies',
      error: error.message,
    });
  }
};

const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    const jobs = await Job.find({ companyName: company.name })
      .select('title jobType status createdAt')
      .sort({ createdAt: -1 });

    const placements = await Application.countDocuments({
      job: { $in: jobs.map(j => j._id) },
      status: { $in: ['Selected', 'Offer Extended'] },
    });

    res.status(200).json({
      success: true,
      company,
      stats: {
        totalJobs: jobs.length,
        totalPlacements: placements,
      },
      recentJobs: jobs.slice(0, 5),
    });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching company',
      error: error.message,
    });
  }
};

const updateCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      company,
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating company',
      error: error.message,
    });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Company deleted successfully',
    });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting company',
      error: error.message,
    });
  }
};

const toggleBlacklist = async (req, res) => {
  try {
    const { reason } = req.body;
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    company.isBlacklisted = !company.isBlacklisted;
    company.blacklistReason = company.isBlacklisted ? reason : null;
    await company.save();

    res.status(200).json({
      success: true,
      message: `Company ${company.isBlacklisted ? 'blacklisted' : 'removed from blacklist'} successfully`,
      company,
    });
  } catch (error) {
    console.error('Blacklist error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating blacklist status',
      error: error.message,
    });
  }
};

const addVisitHistory = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    company.visitHistory.push(req.body);
    company.lastVisitDate = req.body.date;
    company.totalHires += req.body.studentsHired || 0;
    
    await company.save();

    res.status(200).json({
      success: true,
      message: 'Visit history added successfully',
      company,
    });
  } catch (error) {
    console.error('Add visit error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding visit history',
      error: error.message,
    });
  }
};

const addRating = async (req, res) => {
  try {
    const { rating, feedback, interviewExperience } = req.body;
    
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    const Student = require('../models/Student');
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const existingRating = company.ratings.find(
      r => r.student.toString() === student._id.toString()
    );

    if (existingRating) {
      return res.status(400).json({
        success: false,
        message: 'You have already rated this company',
      });
    }

    company.ratings.push({
      student: student._id,
      rating,
      feedback,
      interviewExperience,
    });

    company.calculateAverageRating();
    await company.save();

    res.status(200).json({
      success: true,
      message: 'Rating added successfully',
      company,
    });
  } catch (error) {
    console.error('Add rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding rating',
      error: error.message,
    });
  }
};

const getCompanyRatings = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('ratings.student', 'rollNumber')
      .select('name ratings averageRating');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found',
      });
    }

    res.status(200).json({
      success: true,
      company: company.name,
      averageRating: company.averageRating,
      totalRatings: company.ratings.length,
      ratings: company.ratings,
    });
  } catch (error) {
    console.error('Get ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching ratings',
      error: error.message,
    });
  }
};

module.exports = {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
  toggleBlacklist,
  addVisitHistory,
  addRating,
  getCompanyRatings,
};