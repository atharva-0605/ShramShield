import { Router } from 'express';
import { getReadinessStatus } from '../controllers/readiness.controller';

const router = Router();

router.get('/readiness', getReadinessStatus);

export default router;
