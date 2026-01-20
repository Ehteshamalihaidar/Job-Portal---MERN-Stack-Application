const cron = require('node-cron');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Student = require('../models/Student');
const Announcement = require('../models/Announcement');
const { sendEmail, sendBulkEmails } = require('./emailService');

// Function to send deadline reminders
const sendDeadlineReminders = async () => {
  try {
    console.log('Running deadline reminder job...');
    
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Find jobs with deadlines in 3 days
    const upcomingJobs = await Job.find({
      applyBy: {
        $gte: tomorrow,
        $lte: threeDaysFromNow,
      },
      status: 'Open',
    });

    for (const job of upcomingJobs) {
      // Find eligible students who haven't applied
      const applications = await Application.find({ job: job._id }).select('user');
      const appliedUserIds = applications.map(app => app.user.toString());

      let eligibleStudents = [];
      
      // Build query based on eligibility
      const query = {
        user: { $nin: appliedUserIds },
      };

      if (job.eligibility) {
        if (job.eligibility.minCGPA) {
          query['graduation.cgpa'] = { $gte: job.eligibility.minCGPA };
        }
        if (job.eligibility.branches && job.eligibility.branches.length > 0) {
          query['graduation.branch'] = { $in: job.eligibility.branches };
        }
        if (job.eligibility.maxCurrentArrears !== undefined) {
          query.currentArrears = { $lte: job.eligibility.maxCurrentArrears };
        }
      }

      eligibleStudents = await Student.find(query).populate('user', 'name email');

      const recipients = eligibleStudents
        .filter(s => s.user && s.user.email)
        .map(s => ({
          name: s.user.name,
          email: s.user.email,
        }));

      if (recipients.length > 0) {
        const daysLeft = Math.ceil((new Date(job.applyBy) - new Date()) / (1000 * 60 * 60 * 24));
        
        await sendBulkEmails(recipients, 'deadlineReminder', [job, daysLeft]);
        
        console.log(`Sent deadline reminders to ${recipients.length} students for ${job.companyName}`);
      }
    }
    
    console.log('Deadline reminder job completed');
  } catch (error) {
    console.error('Deadline reminder job error:', error);
  }
};

// Function to publish scheduled announcements
const publishScheduledAnnouncements = async () => {
  try {
    console.log('Checking for scheduled announcements...');
    
    const now = new Date();
    
    const announcements = await Announcement.find({
      isPublished: false,
      scheduledFor: { $lte: now },
    });

    for (const announcement of announcements) {
      announcement.isPublished = true;
      await announcement.save();
      
      console.log(`Published announcement: ${announcement.title}`);
      
      // Send email notifications
      let students = [];

      if (announcement.targetAudience === 'All') {
        students = await Student.find().populate('user', 'name email');
      } else if (announcement.targetAudience === 'Selected Branches') {
        students = await Student.find({
          'graduation.branch': { $in: announcement.branches },
        }).populate('user', 'name email');
      } else if (announcement.targetAudience === 'Selected Years') {
        students = await Student.find({
          'graduation.year': { $in: announcement.years },
        }).populate('user', 'name email');
      }

      const recipients = students
        .filter(s => s.user && s.user.email)
        .map(s => ({
          name: s.user.name,
          email: s.user.email,
        }));

      if (recipients.length > 0) {
        await sendBulkEmails(recipients, 'announcement', [announcement]);
      }
    }
    
    console.log('Scheduled announcements check completed');
  } catch (error) {
    console.error('Scheduled announcements job error:', error);
  }
};

// Initialize cron jobs
const initCronJobs = () => {
  // Run deadline reminders every day at 9 AM
  cron.schedule('0 9 * * *', sendDeadlineReminders);
  
  // Check for scheduled announcements every hour
  cron.schedule('0 * * * *', publishScheduledAnnouncements);
  
  console.log('Cron jobs initialized');
};

module.exports = {
  initCronJobs,
  sendDeadlineReminders, 
  publishScheduledAnnouncements, 
};