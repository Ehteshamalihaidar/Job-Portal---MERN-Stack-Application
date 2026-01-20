const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    rollNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    
    // Personal Details
    firstName: String,
    middleName: String,
    lastName: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER'],
    },
    
    // Academic Details
    tenth: {
      board: String,
      percentage: Number,
      yearOfPassing: Number,
      school: String,
    },
    twelfth: {
      board: String,
      percentage: Number,
      yearOfPassing: Number,
      school: String,
    },
    diploma: {
      board: String,
      percentage: Number,
      yearOfPassing: Number,
      institution: String,
    },
    graduation: {
      degree: String,
      branch: String,
      college: String,
      university: String,
      cgpa: Number,
      semester: Number,
      passedOutYear: Number,
    },
    postGraduation: {
      degree: String,
      branch: String,
      college: String,
      university: String,
      cgpa: Number,
      semester: Number,
      passedOutYear: Number,
    },
    
    // Education Gap
    hasEducationGap: {
      type: Boolean,
      default: false,
    },
    educationGapDetails: String,
    
    // Contact Information
    personalEmail: String,
    phoneNumber: String,
    alternatePhoneNumber: String,
    
    // Address
    currentAddress: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String,
    },
    permanentAddress: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String,
    },
    
    // Parent Information
    fatherName: String,
    fatherOccupation: String,
    fatherPhone: String,
    fatherEmail: String,
    motherName: String,
    motherOccupation: String,
    motherPhone: String,
    motherEmail: String,
    
    // Additional Details
    currentArrears: {
      type: Number,
      default: 0,
    },
    historyArrears: {
      type: Number,
      default: 0,
    },
    
    // Default Resume
    defaultResume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
    },
    
    // Profile Completion
    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Student', studentSchema);