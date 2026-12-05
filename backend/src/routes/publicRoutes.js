import express from 'express';
import { getPublicTicket } from '../controllers/grievanceController.js';

const router = express.Router();

router.get('/track/:code', getPublicTicket);

export default router;
