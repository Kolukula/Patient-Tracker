// routes/inboundRoutes.js
import express from 'express';
import { createInbound, updateStatus, todaysList } from '../controllers/inboundController.js';

const router = express.Router();

router.post('/inbound', createInbound);
router.put('/inbound/:id/status', updateStatus);
router.get('/inbound/today', todaysList);

export default router;

