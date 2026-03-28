import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import type { QuizAttempt, SavedQuiz } from "@/types/quiz";
import { getFirebaseAuth, getFirebaseDb } from "./client";

function stripMeta(data: Record<string, unknown>): SavedQuiz {
  const { updatedAt: _u, ...rest } = data;
  return rest as unknown as SavedQuiz;
}

export async function fetchRemoteQuizzes(uid: string): Promise<SavedQuiz[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const snap = await getDocs(collection(db, "users", uid, "quizzes"));
  return snap.docs.map((d) => stripMeta(d.data() as Record<string, unknown>));
}

export async function fetchRemoteAttempts(uid: string): Promise<QuizAttempt[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const snap = await getDocs(collection(db, "users", uid, "attempts"));
  return snap.docs.map((d) => d.data() as QuizAttempt);
}

export async function pushQuizIfSignedIn(quiz: SavedQuiz): Promise<void> {
  const auth = getFirebaseAuth();
  const db = getFirebaseDb();
  const uid = auth?.currentUser?.uid;
  if (!uid || !db) return;
  await setDoc(doc(db, "users", uid, "quizzes", quiz.id), {
    ...quiz,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteQuizIfSignedIn(quizId: string): Promise<void> {
  const auth = getFirebaseAuth();
  const db = getFirebaseDb();
  const uid = auth?.currentUser?.uid;
  if (!uid || !db) return;
  await deleteDoc(doc(db, "users", uid, "quizzes", quizId));
}

export async function pushAttemptIfSignedIn(
  attempt: QuizAttempt,
): Promise<void> {
  const auth = getFirebaseAuth();
  const db = getFirebaseDb();
  const uid = auth?.currentUser?.uid;
  if (!uid || !db) return;
  await addDoc(collection(db, "users", uid, "attempts"), attempt);
}
