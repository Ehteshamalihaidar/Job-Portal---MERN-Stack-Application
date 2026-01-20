const express = require('express');
const router = express.Router();
const { getJobs, getJobById } = require('../controllers/jobController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/', getJobs);
router.get('/:id', getJobById);

module.exports = router;