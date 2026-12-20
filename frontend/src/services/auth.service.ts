import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithCustomToken,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { getFirebaseAuth } from './firebase';

export class AuthService {
  private getAuthInstance() {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error('Firebase Authentication is not configured on the client. Please check environment variables.');
    }
    return auth;
  }

  /**
   * Register a new user with email and password
   */
  public async register(email: string, password: string): Promise<User> {
    const auth = this.getAuthInstance();
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return userCredential.user;
  }

  /**
   * Sign in an existing user with email and password
   */
  public async login(email: string, password: string): Promise<User> {
    const auth = this.getAuthInstance();
    await setPersistence(auth, browserLocalPersistence);
    const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return userCredential.user;
  }

  /**
   * Sign in an isolated evaluator demo session using a Firebase Custom Token
   * Uses browserSessionPersistence so demo sessions automatically clear when tab closes.
   */
  public async loginWithCustomToken(customToken: string): Promise<User> {
    const auth = this.getAuthInstance();
    await setPersistence(auth, browserSessionPersistence);
    const userCredential = await signInWithCustomToken(auth, customToken);
    return userCredential.user;
  }

  /**
   * Sign out the currently authenticated user
   */
  public async logout(): Promise<void> {
    const auth = this.getAuthInstance();
    await signOut(auth);
  }

  /**
   * Send a password reset email
   */
  public async resetPassword(email: string): Promise<void> {
    const auth = this.getAuthInstance();
    await sendPasswordResetEmail(auth, email.trim());
  }

  /**
   * Get the current user's Firebase ID token
   */
  public async getIdToken(forceRefresh = false): Promise<string | null> {
    const auth = this.getAuthInstance();
    const user = auth.currentUser;
    if (!user) return null;
    return await user.getIdToken(forceRefresh);
  }

  /**
   * Listen to Firebase auth state changes for persistent session handling
   */
  public onAuthStateChanged(callback: (user: User | null) => void): () => void {
    const auth = this.getAuthInstance();
    return onAuthStateChanged(auth, callback);
  }
}

export const authService = new AuthService();
