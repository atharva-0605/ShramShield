import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { workerProfileController } from '../controllers/workerProfile.controller';

const router = Router();

// All routes under /api/worker require valid Firebase ID token authentication
router.use(requireAuth);

// Authenticated worker profile endpoints (scoped to caller's verified token)
router.get('/profile', (req, res) => workerProfileController.getMyProfile(req, res));
router.post('/profile', (req, res) => workerProfileController.upsertMyProfile(req, res));
router.put('/profile', (req, res) => workerProfileController.upsertMyProfile(req, res));

// Explicit UID targeted endpoints to test and enforce cross-worker authorization boundaries
router.get('/profile/:targetUid', (req, res) => workerProfileController.getProfileByUid(req, res));
router.put('/profile/:targetUid', (req, res) => workerProfileController.updateProfileByUid(req, res));

export default router;
