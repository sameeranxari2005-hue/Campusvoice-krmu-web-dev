import express from 'express';
import {
  getResolutionTimeReport,
  getPendingCountsReport,
  getOverviewMetrics,
  exportGrievancesCSV,
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
// Available to admin and department officers
router.use(authorize('admin', 'officer'));

router.get('/overview', getOverviewMetrics);
router.get('/resolution-times', getResolutionTimeReport);
router.get('/pending-counts', getPendingCountsReport);
router.get('/export/csv', exportGrievancesCSV);

export default router;
