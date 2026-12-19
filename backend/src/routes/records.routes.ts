/**
 * ShramShield AI - Records Routes
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { recordsController } from '../controllers/records.controller';

const router = Router();

// All record endpoints require verified Firebase ID token authentication
router.use(requireAuth);

// Batch Confirmation & Aggregated Summary
router.post('/confirm', (req, res) => recordsController.confirmBatch(req, res));
router.get('/summary', (req, res) => recordsController.getSummary(req, res));

// Employment Agreements CRUD
router.get('/employments', (req, res) => recordsController.listEmployments(req, res));
router.post('/employments', (req, res) => recordsController.createEmployment(req, res));
router.get('/employments/:id', (req, res) => recordsController.getEmployment(req, res));
router.put('/employments/:id', (req, res) => recordsController.updateEmployment(req, res));
router.delete('/employments/:id', (req, res) => recordsController.deleteEmployment(req, res));

// Attendance Records CRUD
router.get('/attendance', (req, res) => recordsController.listAttendance(req, res));
router.post('/attendance', (req, res) => recordsController.createAttendance(req, res));
router.get('/attendance/:id', (req, res) => recordsController.getAttendance(req, res));
router.put('/attendance/:id', (req, res) => recordsController.updateAttendance(req, res));
router.delete('/attendance/:id', (req, res) => recordsController.deleteAttendance(req, res));

// Payment Records CRUD
router.get('/payments', (req, res) => recordsController.listPayments(req, res));
router.post('/payments', (req, res) => recordsController.createPayment(req, res));
router.get('/payments/:id', (req, res) => recordsController.getPayment(req, res));
router.put('/payments/:id', (req, res) => recordsController.updatePayment(req, res));
router.delete('/payments/:id', (req, res) => recordsController.deletePayment(req, res));

export default router;
