const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    jobType: {
      type: String,
      enum: [
        'Full Time',
        'Intern + Full Time',
        'Intern Leads to Full Time',
        'Summer Intern',
        'Regular Intern',
      ],
      required: true,
    },
    
    // Compensation
    internshipStipend: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'INR',
      },
    },
    fullTimeCTC: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'INR',
      },
    },
    
    // Important Dates
    applyBy: {
      type: Date,
      required: true,
    },
    dateOfVisit: Date,
    hiringStartsOn: Date,
    internStartsOn: Date,
    
    // Duration & Mode
    duration: String,
    modeOfIntern: {
      type: String,
      enum: ['ONLINE', 'OFFLINE', 'HYBRID', 'NOT_YET_DECIDED', ''],
    },
    modeOfVisit: {
      type: String,
      enum: ['ONLINE', 'OFFLINE', 'BOTH', 'NOT_YET_DECIDED'],
    },
    
    // Location
    location: String,
    
    // Job Category
    category: {
      type: String,
      enum: [
        'Core',
        'IT Services',
        'Dream',
        'Marquee',
        'Regular Intern',
        'UnClassified',
      ],
    },
    profile: String,
    internshipSeason: String,
    
    // Eligibility Criteria
    eligibility: {
      minCGPA: Number,
      maxCurrentArrears: Number,
      maxHistoryArrears: Number,
      
      // 10th, 12th, Diploma
      tenthPercentage: Number,
      twelfthPercentage: Number,
      diplomaPercentage: Number,
      
      // Education requirement
      higherSecondaryEducation: {
        type: String,
        enum: ['12th', 'Diploma', 'Either', 'Both'],
      },
      
      gender: {
        type: String,
        enum: ['MALE', 'FEMALE', 'BOTH', ''],
      },
      
      academicsAttendance: Number,
      tpAttendance: Number,
      
      passedOutYears: [Number],
      
      colleges: [String],
      courses: [String],
      branches: [String],
    },
    
    // Job Description
    description: String,
    responsibilities: [String],
    qualifications: [String],
    desiredSkills: [String],
    
    // Hiring Process
    hiringWorkflow: [
      {
        roundName: String,
        roundType: {
          type: String,
          enum: [
            'SCREENING',
            'TEST',
            'TECHNICAL_INTERVIEW',
            'HR_INTERVIEW',
            'OTHERS',
          ],
        },
        description: String,
      },
    ],
    
    // Status
    status: {
      type: String,
      enum: ['Open', 'Closed', 'In Progress'],
      default: 'Open',
    },
    
    // Files
    attachments: [
      {
        filename: String,
        path: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    
    // Questions for students
    questionsForStudents: [
      {
        question: String,
        isRequired: {
          type: Boolean,
          default: false,
        },
      },
    ],
    
    // Points
    eligibleNotAppliedPointsDeduct: {
      type: Number,
      default: 0,
    },
    
    // Created By
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', jobSchema);