const nodemailer = require('nodemailer');
// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email transporter error:', error);
  } else {
    console.log('✅ Email service is ready');
    console.log('📧 Email configured for:', process.env.EMAIL_USER);
  }
});

// Email templates
const emailTemplates = {
  jobPosted: (studentName, job) => ({
    subject: `New Job Opening: ${job.companyName} - ${job.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #667eea;">New Job Opportunity!</h2>
        <p>Hi ${studentName},</p>
        <p>A new job has been posted that matches your profile:</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${job.companyName}</h3>
          <p><strong>Position:</strong> ${job.title}</p>
          <p><strong>Type:</strong> ${job.jobType}</p>
          <p><strong>Category:</strong> ${job.category}</p>
          <p><strong>Apply By:</strong> ${new Date(job.applyBy).toLocaleDateString()}</p>
          ${job.fullTimeCTC ? `<p><strong>CTC:</strong> ₹${(job.fullTimeCTC.min / 100000).toFixed(1)} - ${(job.fullTimeCTC.max / 100000).toFixed(1)} LPA</p>` : ''}
        </div>
        <p>
          <a href="${process.env.CLIENT_URL}/student/jobs/${job._id}" 
             style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            View Job Details
          </a>
        </p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          Best regards,<br/>
          Placement Cell Team
        </p>
      </div>
    `,
  }),

  applicationStatusChanged: (studentName, job, newStatus) => ({
    subject: `Application Update: ${job.companyName} - ${newStatus}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #667eea;">Application Status Update</h2>
        <p>Hi ${studentName},</p>
        <p>Your application status has been updated:</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${job.companyName}</h3>
          <p><strong>Position:</strong> ${job.title}</p>
          <p><strong>New Status:</strong> <span style="color: ${getStatusColor(newStatus)}; font-weight: bold;">${newStatus}</span></p>
        </div>
        ${getStatusMessage(newStatus)}
        <p>
          <a href="${process.env.CLIENT_URL}/student/applications" 
             style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            View Application
          </a>
        </p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          Best regards,<br/>
          Placement Cell Team
        </p>
      </div>
    `,
  }),

  deadlineReminder: (studentName, job, daysLeft) => ({
    subject: `Reminder: ${job.companyName} - Application Deadline Approaching`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f57c00;">⏰ Deadline Reminder</h2>
        <p>Hi ${studentName},</p>
        <p>This is a reminder that the application deadline for the following job is approaching:</p>
        <div style="background: #fff3e0; border-left: 4px solid #f57c00; padding: 20px; margin: 20px 0;">
          <h3 style="margin-top: 0;">${job.companyName} - ${job.title}</h3>
          <p style="color: #e65100; font-weight: bold;">Deadline: ${new Date(job.applyBy).toLocaleDateString()} (${daysLeft} days left)</p>
        </div>
        <p>Don't miss this opportunity!</p>
        <p>
          <a href="${process.env.CLIENT_URL}/student/jobs/${job._id}" 
             style="background: #f57c00; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Apply Now
          </a>
        </p>
      </div>
    `,
  }),

  announcement: (studentName, announcement) => ({
    subject: `${announcement.priority === 'High' ? '🔴 URGENT: ' : ''}${announcement.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #667eea;">📢 ${announcement.title}</h2>
        <p>Hi ${studentName},</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${announcement.content}
        </div>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          Posted on: ${new Date(announcement.createdAt).toLocaleDateString()}<br/>
          Placement Cell Team
        </p>
      </div>
    `,
  }),

  bulkEmail: (studentName, subject, message) => ({
    subject: subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #667eea;">Message from Placement Cell</h2>
        <p>Hi ${studentName},</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${message}
        </div>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          Best regards,<br/>
          Placement Cell Team
        </p>
      </div>
    `,
  }),
};

// Helper functions
const getStatusColor = (status) => {
  const colors = {
    'Applied': '#2196F3',
    'Under Review': '#FF9800',
    'Shortlisted': '#4CAF50',
    'Rejected': '#F44336',
    'Selected': '#4CAF50',
    'Offer Extended': '#8BC34A',
  };
  return colors[status] || '#666';
};

const getStatusMessage = (status) => {
  const messages = {
    'Under Review': '<p>Your application is being reviewed by the company. We will update you soon!</p>',
    'Shortlisted': '<p style="color: #4CAF50;"><strong>Congratulations!</strong> You have been shortlisted for the next round.</p>',
    'Rejected': '<p>Thank you for applying. Unfortunately, you were not selected for this position. Keep applying to other opportunities!</p>',
    'Selected': '<p style="color: #4CAF50;"><strong>Congratulations!</strong> You have been selected! Further details will be shared soon.</p>',
    'Offer Extended': '<p style="color: #4CAF50;"><strong>Congratulations!</strong> An offer has been extended to you. Please check your email for offer details.</p>',
  };
  return messages[status] || '<p>Your application status has been updated.</p>';
};

// Send email function
const sendEmail = async (to, template, data) => {
  try {
    let emailContent;
    
    if (template === 'custom') {
      emailContent = emailTemplates.bulkEmail(data.studentName, data.subject, data.message);
    } else {
      emailContent = emailTemplates[template](...data);
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || `"Placement Cell" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: emailContent.subject,
      html: emailContent.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${to} - Message ID: ${info.messageId}`);
    return { success: true };
  } catch (error) {
    console.error('❌ Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Send bulk emails
const sendBulkEmails = async (recipients, template, data) => {
  const results = [];
  
  for (const recipient of recipients) {
    const result = await sendEmail(
      recipient.email,
      template,
      template === 'custom' ? { ...data, studentName: recipient.name } : [recipient.name, ...data]
    );
    results.push({ email: recipient.email, ...result });
  }
  
  return results;
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  emailTemplates,
};