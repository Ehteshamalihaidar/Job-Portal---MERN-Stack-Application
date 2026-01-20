const express = require('express');
const router = express.Router();
const {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
  toggleBlacklist,
  addVisitHistory,
  addRating,
  getCompanyRatings,
} = require('../controllers/companyController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// All routes require authentication
router.use(protect);

// Admin routes
router.post('/', authorize('admin'), createCompany);
router.get('/', authorize('admin'), getCompanies);
router.get('/:id', authorize('admin'), getCompanyById);
router.put('/:id', authorize('admin'), updateCompany);
router.delete('/:id', authorize('admin'), deleteCompany);
router.patch('/:id/blacklist', authorize('admin'), toggleBlacklist);
router.post('/:id/visit', authorize('admin'), addVisitHistory);

// Student routes
router.post('/:id/rating', authorize('student'), addRating);
router.get('/:id/ratings', getCompanyRatings);

module.exports = router;