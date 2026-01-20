const Announcement = require('../models/Announcement');
const Student = require('../models/Student');
const { sendBulkEmails } = require('../utils/emailService');

const createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      content,
      priority,
      isPinned,
      targetAudience,
      branches,
      years,
      scheduledFor,
      sendEmail,
    } = req.body;

    const announcement = await Announcement.create({
      title,
      content,
      priority,
      isPinned,
      targetAudience,
      branches,
      years,
      scheduledFor,
      isPublished: scheduledFor ? false : true,
      createdBy: req.user.id,
    });

    // Send email notifications if requested
    if (sendEmail) {
      let students = [];

      if (targetAudience === 'All') {
        students = await Student.find().populate('user', 'name email');
      } else if (targetAudience === 'Selected Branches' && branches && branches.length > 0) {
        students = await Student.find({
          'graduation.branch': { $in: branches },
        }).populate('user', 'name email');
      } else if (targetAudience === 'Selected Years' && years && years.length > 0) {
        students = await Student.find({
          'graduation.year': { $in: years },
        }).populate('user', 'name email');
      }

      const recipients = students
        .filter(s => s.user && s.user.email)
        .map(s => ({
          name: s.user.name,
          email: s.user.email,
        }));

      if (recipients.length > 0) {
        sendBulkEmails(recipients, 'announcement', [announcement]).catch(err =>
          console.error('Email notification error:', err)
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      announcement,
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating announcement',
      error: error.message,
    });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const announcements = await Announcement.find({ isPublished: true })
      .populate('createdBy', 'name')
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Announcement.countDocuments({ isPublished: true });

    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      announcements,
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcements',
      error: error.message,
    });
  }
};

const getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    res.status(200).json({
      success: true,
      announcement,
    });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching announcement',
      error: error.message,
    });
  }
};

const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully',
      announcement,
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating announcement',
      error: error.message,
    });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully',
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting announcement',
      error: error.message,
    });
  }
};

const togglePinAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    announcement.isPinned = !announcement.isPinned;
    await announcement.save();

    res.status(200).json({
      success: true,
      message: `Announcement ${announcement.isPinned ? 'pinned' : 'unpinned'} successfully`,
      announcement,
    });
  } catch (error) {
    console.error('Pin announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Error toggling pin status',
      error: error.message,
    });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  togglePinAnnouncement,
};