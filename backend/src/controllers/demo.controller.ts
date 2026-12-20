/**
 * ShramShield AI - Isolated Evaluator Demo Controller
 */

import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { demoService } from '../services/demo.service';

export class DemoController {
  /**
   * POST /api/demo/start
   * Creates a fresh ephemeral isolated demo sandbox with Ramesh Kumar / Sunrise Construction data.
   */
  public async start(_req: Request, res: Response): Promise<void> {
    try {
      const session = await demoService.startDemoSession();
      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to start interactive demo session';
      res.status(500).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * POST /api/demo/restart
   * Resets the authenticated demo sandbox back to initial fictional records.
   */
  public async restart(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      const result = await demoService.restartDemoSession(req.user.uid);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to restart demo session';
      const status = message.includes('Forbidden') ? 403 : 500;
      res.status(status).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * POST /api/demo/exit
   * Immediately deletes the isolated demo account and all its sandbox records.
   */
  public async exit(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user?.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }
      await demoService.destroyDemoSession(req.user.uid);
      res.status(200).json({
        success: true,
        message: 'Demo sandbox session ended and temporary data deleted.',
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to exit demo session';
      const status = message.includes('Forbidden') ? 403 : 500;
      res.status(status).json({
        success: false,
        error: message,
      });
    }
  }
}

export const demoController = new DemoController();
