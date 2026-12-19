import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { workerProfileService } from '../services/workerProfile.service';

/**
 * Controller for Worker Profile management.
 * Enforces strict user-specific access controls.
 */
export class WorkerProfileController {
  /**
   * GET /api/worker/profile
   * Retrieve the authenticated worker's own profile.
   */
  public async getMyProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized: Missing user identity' });
        return;
      }

      const profile = await workerProfileService.getProfile(user.uid);

      if (!profile) {
        res.status(200).json({
          success: true,
          profile: null,
          isNewUser: true,
          message: 'Worker profile does not exist yet. Please complete registration profile setup.',
        });
        return;
      }

      res.status(200).json({
        success: true,
        profile,
        isNewUser: false,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to retrieve profile';
      res.status(500).json({ success: false, error: message });
    }
  }

  /**
   * PUT /api/worker/profile or POST /api/worker/profile
   * Create or update the authenticated worker's own profile.
   */
  public async upsertMyProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized: Missing user identity' });
        return;
      }

      const email = user.email || req.body.email || '';
      const profile = await workerProfileService.saveProfile(user.uid, email, req.body);

      res.status(200).json({
        success: true,
        message: 'Worker profile saved successfully',
        profile,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to save profile';
      res.status(400).json({ success: false, error: message });
    }
  }

  /**
   * GET /api/worker/profile/:targetUid
   * Demonstrates strict cross-worker isolation.
   * Access to any UID other than the authenticated worker's UID is strictly rejected with 403 Forbidden.
   */
  public async getProfileByUid(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const authenticatedUid = req.user?.uid;
      const targetUid = req.params.targetUid;

      if (!authenticatedUid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      if (authenticatedUid !== targetUid) {
        res.status(403).json({
          success: false,
          error: 'Forbidden: Access denied. You cannot view another worker\'s profile.',
          requesterUid: authenticatedUid,
          attemptedTargetUid: targetUid,
        });
        return;
      }

      const profile = await workerProfileService.getProfile(authenticatedUid);
      res.status(200).json({
        success: true,
        profile,
        isNewUser: profile === null,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to retrieve profile';
      res.status(500).json({ success: false, error: message });
    }
  }

  /**
   * PUT /api/worker/profile/:targetUid
   * Rejects any attempt to modify another worker's profile with 403 Forbidden.
   */
  public async updateProfileByUid(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const authenticatedUid = req.user?.uid;
      const targetUid = req.params.targetUid;

      if (!authenticatedUid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      if (authenticatedUid !== targetUid) {
        res.status(403).json({
          success: false,
          error: 'Forbidden: Access denied. You cannot modify another worker\'s profile.',
          requesterUid: authenticatedUid,
          attemptedTargetUid: targetUid,
        });
        return;
      }

      const email = req.user?.email || req.body.email || '';
      const profile = await workerProfileService.saveProfile(authenticatedUid, email, req.body);

      res.status(200).json({
        success: true,
        message: 'Worker profile updated successfully',
        profile,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update profile';
      res.status(400).json({ success: false, error: message });
    }
  }
}

export const workerProfileController = new WorkerProfileController();
