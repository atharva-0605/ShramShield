/**
 * ShramShield AI - Wage Calculation Controller
 * Phase 5.1: Deterministic Wage Calculation Engine
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { wageCalculationService } from '../services/wageCalculation.service';
import { discrepancyService } from '../services/discrepancy.service';
import { WageCalculationQuery } from '../types/wageCalculation.types';

export class WageController {
  /**
   * POST /api/wages/calculate
   * GET /api/wages/calculate
   * Computes transparent deterministic wage calculation for an authenticated worker
   */
  public async calculateWages(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication token',
        });
        return;
      }

      // Extract parameters from body or query string
      const employmentId = (req.body?.employmentId || req.query?.employmentId) as string;
      const startDate = (req.body?.startDate || req.query?.startDate) as string | undefined;
      const endDate = (req.body?.endDate || req.query?.endDate) as string | undefined;
      const includePending = req.body?.includePendingPayments ?? req.query?.includePendingPayments === 'true';

      if (!employmentId || typeof employmentId !== 'string' || !employmentId.trim()) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: employmentId',
        });
        return;
      }

      const query: WageCalculationQuery = {
        employmentId: employmentId.trim(),
        startDate: startDate?.trim(),
        endDate: endDate?.trim(),
        includePendingPayments: Boolean(includePending),
      };

      const result = await wageCalculationService.calculateWages(user.uid, query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Wage calculation failed';
      const statusCode = message.includes('not found') || message.includes('does not belong') ? 404 : 400;

      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * POST /api/wages/discrepancies/detect
   * Deterministically calculates wages, detects potential discrepancies, generates
   * multilingual AI explanations, and saves alert records.
   */
  public async detectDiscrepancies(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication token',
        });
        return;
      }

      const employmentId = (req.body?.employmentId || req.query?.employmentId) as string;
      const startDate = (req.body?.startDate || req.query?.startDate) as string | undefined;
      const endDate = (req.body?.endDate || req.query?.endDate) as string | undefined;

      if (!employmentId || typeof employmentId !== 'string' || !employmentId.trim()) {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: employmentId',
        });
        return;
      }

      const query: WageCalculationQuery = {
        employmentId: employmentId.trim(),
        startDate: startDate?.trim(),
        endDate: endDate?.trim(),
      };

      const result = await discrepancyService.detectAndPersistDiscrepancies(user.uid, query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Discrepancy detection failed';
      const statusCode = message.includes('not found') || message.includes('does not belong') ? 404 : 400;

      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * GET /api/wages/discrepancies
   * List all saved discrepancies for the authenticated worker
   */
  public async listDiscrepancies(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication token',
        });
        return;
      }

      const employmentId = req.query?.employmentId as string | undefined;
      const discrepancies = await discrepancyService.listDiscrepancies(user.uid, employmentId);

      res.status(200).json({
        success: true,
        data: discrepancies,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list discrepancies';
      res.status(400).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * PATCH /api/wages/discrepancies/:id/resolve
   * Mark a discrepancy as resolved
   */
  public async resolveDiscrepancy(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication token',
        });
        return;
      }

      const discrepancyId = req.params?.id;
      if (!discrepancyId || typeof discrepancyId !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Missing required parameter: discrepancyId',
        });
        return;
      }

      const resolved = await discrepancyService.resolveDiscrepancy(user.uid, discrepancyId);

      res.status(200).json({
        success: true,
        data: resolved,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to resolve discrepancy';
      res.status(400).json({
        success: false,
        error: message,
      });
    }
  }
}

export const wageController = new WageController();
