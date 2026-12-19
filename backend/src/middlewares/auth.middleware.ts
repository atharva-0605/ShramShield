import { Response, NextFunction } from 'express';
import { firebaseAdminService } from '../services/firebaseAdmin.service';
import { AuthenticatedRequest } from '../types/auth.types';

/**
 * Authentication middleware that verifies Firebase ID tokens.
 * Identity is derived strictly from the verified cryptographically-signed token,
 * never from untrusted headers, body fields, or query parameters.
 */
export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Missing or malformed Authorization header. Expected Bearer <token>',
      });
      return;
    }

    const token = authHeader.split('Bearer ')[1]?.trim();
    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: ID token cannot be empty',
      });
      return;
    }

    if (!firebaseAdminService.isConfigured()) {
      res.status(503).json({
        success: false,
        error: 'Service Unavailable: Firebase Admin authentication service is not initialized',
      });
      return;
    }

    const auth = firebaseAdminService.getAuth();
    const decodedToken = await auth.verifyIdToken(token);

    if (!decodedToken || !decodedToken.uid) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid token claims or missing UID',
      });
      return;
    }

    // Attach verified user identity
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified,
    };

    next();
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Token verification failed';
    res.status(401).json({
      success: false,
      error: `Unauthorized: ${errorMessage}`,
    });
  }
};
