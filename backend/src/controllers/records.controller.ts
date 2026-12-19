/**
 * ShramShield AI - Records Controller
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { recordConfirmationService } from '../services/recordConfirmation.service';
import {
  employmentRepository,
  attendanceRepository,
  paymentRepository,
} from '../repositories/firestore.repository';

export class RecordsController {
  /**
   * POST /api/records/confirm
   * Confirms and atomically saves employment agreements, attendance, and payments.
   */
  public async confirmBatch(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized: Missing worker authentication' });
        return;
      }

      const result = await recordConfirmationService.confirmAndPersistBatch(user.uid, req.body);
      res.status(result.isDuplicate ? 200 : 201).json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to confirm and save records';
      res.status(400).json({ success: false, error: message });
    }
  }

  /**
   * GET /api/records/summary
   * Returns aggregated statistics and summaries for active jobs, hours, and wages.
   */
  public async getSummary(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized: Missing worker authentication' });
        return;
      }

      const summary = await recordConfirmationService.getRecordsSummary(user.uid);
      res.status(200).json({ success: true, summary });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load records summary';
      res.status(500).json({ success: false, error: message });
    }
  }

  // =========================================================================
  // EMPLOYMENT AGREEMENTS CRUD
  // =========================================================================

  public async listEmployments(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const result = await employmentRepository.list(user.uid, { limit });
      res.status(200).json({ success: true, data: result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list employments';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async createEmployment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const created = await employmentRepository.create(user.uid, req.body);
      res.status(201).json({ success: true, data: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create employment';
      res.status(400).json({ success: false, error: message });
    }
  }

  public async getEmployment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const record = await employmentRepository.getById(user.uid, recordId);
      if (!record) {
        res.status(404).json({ success: false, error: 'Employment record not found' });
        return;
      }
      res.status(200).json({ success: true, data: record });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to get employment';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async updateEmployment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const updated = await employmentRepository.update(user.uid, recordId, req.body);
      res.status(200).json({ success: true, data: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update employment';
      const statusCode = message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({ success: false, error: message });
    }
  }

  public async deleteEmployment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const deleted = await employmentRepository.delete(user.uid, recordId);
      if (!deleted) {
        res.status(404).json({ success: false, error: 'Employment record not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Employment record deleted successfully' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete employment';
      res.status(400).json({ success: false, error: message });
    }
  }

  // =========================================================================
  // ATTENDANCE RECORDS CRUD
  // =========================================================================

  public async listAttendance(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const result = await attendanceRepository.list(user.uid, { limit });
      res.status(200).json({ success: true, data: result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list attendance';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async createAttendance(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const created = await attendanceRepository.create(user.uid, req.body);
      res.status(201).json({ success: true, data: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create attendance';
      res.status(400).json({ success: false, error: message });
    }
  }

  public async getAttendance(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const record = await attendanceRepository.getById(user.uid, recordId);
      if (!record) {
        res.status(404).json({ success: false, error: 'Attendance record not found' });
        return;
      }
      res.status(200).json({ success: true, data: record });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to get attendance';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async updateAttendance(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const updated = await attendanceRepository.update(user.uid, recordId, req.body);
      res.status(200).json({ success: true, data: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update attendance';
      const statusCode = message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({ success: false, error: message });
    }
  }

  public async deleteAttendance(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const deleted = await attendanceRepository.delete(user.uid, recordId);
      if (!deleted) {
        res.status(404).json({ success: false, error: 'Attendance record not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Attendance record deleted successfully' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete attendance';
      res.status(400).json({ success: false, error: message });
    }
  }

  // =========================================================================
  // PAYMENT RECORDS CRUD
  // =========================================================================

  public async listPayments(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const result = await paymentRepository.list(user.uid, { limit });
      res.status(200).json({ success: true, data: result });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list payments';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async createPayment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const created = await paymentRepository.create(user.uid, req.body);
      res.status(201).json({ success: true, data: created });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create payment';
      res.status(400).json({ success: false, error: message });
    }
  }

  public async getPayment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const record = await paymentRepository.getById(user.uid, recordId);
      if (!record) {
        res.status(404).json({ success: false, error: 'Payment record not found' });
        return;
      }
      res.status(200).json({ success: true, data: record });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to get payment';
      res.status(500).json({ success: false, error: message });
    }
  }

  public async updatePayment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const updated = await paymentRepository.update(user.uid, recordId, req.body);
      res.status(200).json({ success: true, data: updated });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update payment';
      const statusCode = message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({ success: false, error: message });
    }
  }

  public async deletePayment(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const recordId = String(req.params.id);
      const deleted = await paymentRepository.delete(user.uid, recordId);
      if (!deleted) {
        res.status(404).json({ success: false, error: 'Payment record not found' });
        return;
      }
      res.status(200).json({ success: true, message: 'Payment record deleted successfully' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete payment';
      res.status(400).json({ success: false, error: message });
    }
  }
}

export const recordsController = new RecordsController();
