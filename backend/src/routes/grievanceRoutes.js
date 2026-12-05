import express from 'express';
import {
  createGrievance,
  getGrievances,
  getGrievanceById,
  updateGrievanceStatus,
  submitFeedback,
  escalateGrievance,
  addChatMessage,
  reassignGrievance,
} from '../controllers/grievanceController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadAttachment } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(uploadAttachment.array('attachments', 3), createGrievance)
  .get(getGrievances);

router.route('/:id')
  .get(getGrievanceById);

router.route('/:id/status')
  .patch(authorize('officer', 'admin'), updateGrievanceStatus);

router.route('/:id/feedback')
  .post(submitFeedback);

router.route('/:id/escalate')
  .post(escalateGrievance);

router.route('/:id/messages')
  .post(addChatMessage);

router.route('/:id/reassign')
  .post(authorize('admin'), reassignGrievance);

export default router;
