"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { mergeAttemptsFromRemote, mergeQuizzesFromRemote } from "@/lib/client/storage";
import {
  fetchRemoteAttempts,
  fetchRemoteQuizzes,
} from "@/lib/firebase/cloud";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";

type AuthState = {
  user: User | null;
  loading: boolean;
};

const FirebaseUserContext = createContext<AuthState>({
  user: null,
  loading: true,
});

export function FirebaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          const [quizzes, attempts] = await Promise.all([
            fetchRemoteQuizzes(u.uid),
            fetchRemoteAttempts(u.uid),
          ]);
          mergeQuizzesFromRemote(quizzes);
          mergeAttemptsFromRemote(attempts);
        } catch (e) {
          console.error("Firebase sync failed:", e);
        }
      }
      setLoading(false);
    });
  }, []);

  const value = useMemo(() => ({ user, loading }), [user, loading]);
  return (
    <FirebaseUserContext.Provider value={value}>
      {children}
    </FirebaseUserContext.Provider>
  );
}

export function useFirebaseUser() {
  return useContext(FirebaseUserContext);
}
