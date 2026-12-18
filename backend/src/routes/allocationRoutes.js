const express = require('express');
const {
  getAllocations,
  createAllocation,
  releaseAllocation,
  deleteAllocation,
} = require('../controllers/allocationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getAllocations).post(createAllocation);
router.put('/:id/release', releaseAllocation);
router.delete('/:id', deleteAllocation);

module.exports = router;
