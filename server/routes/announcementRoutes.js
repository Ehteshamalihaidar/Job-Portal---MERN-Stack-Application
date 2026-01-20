const express = require('express');
const router = express.Router();
const {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
  togglePinAnnouncement,
} = require('../controllers/announcementController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// All routes require authentication
router.use(protect);

// Public routes (all authenticated users)
router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);

// Admin only routes
router.post('/', authorize('admin'), createAnnouncement);
router.put('/:id', authorize('admin'), updateAnnouncement);
router.delete('/:id', authorize('admin'), deleteAnnouncement);
router.patch('/:id/pin', authorize('admin'), togglePinAnnouncement);

module.exports = router;