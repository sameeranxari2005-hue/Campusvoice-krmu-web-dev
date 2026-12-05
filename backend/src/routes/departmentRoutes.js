import express from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  assignOfficerToDepartment,
  getAllOfficers,
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getDepartments);
router.get('/officers', protect, authorize('admin'), getAllOfficers);
router.post('/', protect, authorize('admin'), createDepartment);
router.patch('/:id', protect, authorize('admin'), updateDepartment);
router.post('/assign-officer', protect, authorize('admin'), assignOfficerToDepartment);

export default router;
