import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "./client";

export function firebaseAuthNotReadyMessage(): string {
  return "Firebase is not set up. Add NEXT_PUBLIC_FIREBASE_* variables to .env.local (see .env.example).";
}

export function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case "auth/invalid-email":
      return "Invalid email address.";
    case "auth/weak-password":
      return "Use at least 6 characters for the password.";
    case "auth/email-already-in-use":
      return "That email is already registered.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Try again later.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in window was closed.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    default:
      return "Something went wrong. Try again.";
  }
}

export function assertFirebaseAuthReady(): void {
  if (!isFirebaseConfigured()) {
    throw new Error(firebaseAuthNotReadyMessage());
  }
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<void> {
  assertFirebaseAuthReady();
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(firebaseAuthNotReadyMessage());
  const cred = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  if (displayName?.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim() });
  }
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<void> {
  assertFirebaseAuthReady();
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(firebaseAuthNotReadyMessage());
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export async function loginWithGoogle(): Promise<void> {
  assertFirebaseAuthReady();
  const auth = getFirebaseAuth();
  if (!auth) throw new Error(firebaseAuthNotReadyMessage());
  await signInWithPopup(auth, googleProvider);
}

export async function logoutFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (auth) await signOut(auth);
}
