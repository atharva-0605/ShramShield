/**
 * ShramShield AI - Grievance Controller
 * Stage 7: AI Grievance Assistance & PDF Generation
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { grievanceService } from '../services/grievance.service';

export class GrievanceController {
  /**
   * POST /api/grievances/generate-draft
   */
  public async generateDraft(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const {
        employmentId,
        discrepancyId,
        evidenceIds,
        grievanceType = 'unpaid_wages',
        recipientAuthority = 'Labour Commissioner / Conciliation Officer',
        language = 'en',
        customNotes,
      } = req.body;

      if (!employmentId || typeof employmentId !== 'string') {
        res.status(400).json({ success: false, error: 'employmentId is required' });
        return;
      }

      const draft = await grievanceService.generateDraft(user.uid, {
        employmentId,
        discrepancyId,
        evidenceIds,
        grievanceType,
        recipientAuthority,
        language: ['en', 'hi', 'mr'].includes(language) ? language : 'en',
        customNotes,
      });

      res.status(200).json({
        success: true,
        data: draft,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Draft generation failed';
      const status = msg.toLowerCase().includes('insufficient') || msg.toLowerCase().includes('not found') ? 400 : 500;
      res.status(status).json({ success: false, error: msg });
    }
  }

  /**
   * POST /api/grievances
   * Save confirmed grievance
   */
  public async create(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const created = await grievanceService.createGrievance(user.uid, req.body);
      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to save grievance';
      res.status(500).json({ success: false, error: msg });
    }
  }

  /**
   * GET /api/grievances
   */
  public async list(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const grievances = await grievanceService.listGrievances(user.uid);
      res.status(200).json({
        success: true,
        data: grievances,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to list grievances';
      res.status(500).json({ success: false, error: msg });
    }
  }

  /**
   * GET /api/grievances/:id
   */
  public async getById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const rawId = req.params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;
      const record = await grievanceService.getGrievanceById(user.uid, id);

      if (!record) {
        res.status(404).json({ success: false, error: 'Grievance not found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: record,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to load grievance';
      res.status(500).json({ success: false, error: msg });
    }
  }

  /**
   * PUT /api/grievances/:id
   */
  public async update(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const rawId = req.params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;
      const updated = await grievanceService.updateGrievance(user.uid, id, req.body);

      if (!updated) {
        res.status(404).json({ success: false, error: 'Grievance not found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to update grievance';
      res.status(500).json({ success: false, error: msg });
    }
  }

  /**
   * DELETE /api/grievances/:id
   */
  public async delete(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const rawId = req.params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;
      const deleted = await grievanceService.deleteGrievance(user.uid, id);

      if (!deleted) {
        res.status(404).json({ success: false, error: 'Grievance not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Grievance deleted successfully',
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to delete grievance';
      res.status(500).json({ success: false, error: msg });
    }
  }

  /**
   * GET /api/grievances/:id/pdf
   * Download or stream PDF
   */
  public async downloadPdf(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const rawId = req.params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;
      const isDemo =
        Boolean(user.email?.endsWith('@demo.shramshield.invalid')) ||
        user.uid.startsWith('demo_') ||
        Boolean((user as unknown as Record<string, unknown>).isDemo);
      const pdfBuffer = await grievanceService.generatePdf(user.uid, id, isDemo);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="ShramShield-Grievance-${id}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.end(pdfBuffer);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to generate PDF';
      const statusCode = msg.toLowerCase().includes('not found') ? 404 : 500;
      res.status(statusCode).json({ success: false, error: msg });
    }
  }
}

export const grievanceController = new GrievanceController();
