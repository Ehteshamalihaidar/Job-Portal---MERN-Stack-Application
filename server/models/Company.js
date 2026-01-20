const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: String,
    industry: String,
    website: String,
    logo: String,
    
    contactInfo: {
      email: String,
      phone: String,
      address: String,
    },
    
    isBlacklisted: {
      type: Boolean,
      default: false,
    },
    
    blacklistReason: String,
    
    visitHistory: [
      {
        date: Date,
        jobsPosted: Number,
        studentsHired: Number,
        averagePackage: Number,
        notes: String,
      },
    ],
    
    ratings: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Student',
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
        },
        feedback: String,
        interviewExperience: String,
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    
    averageRating: {
      type: Number,
      default: 0,
    },
    
    totalHires: {
      type: Number,
      default: 0,
    },
    
    lastVisitDate: Date,
    
    tags: [String],
    
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Calculate average rating
companySchema.methods.calculateAverageRating = function () {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, rating) => acc + rating.rating, 0);
    this.averageRating = sum / this.ratings.length;
  }
};

module.exports = mongoose.model('Company', companySchema);