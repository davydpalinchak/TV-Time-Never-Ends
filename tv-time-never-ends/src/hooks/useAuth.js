import { useState, useCallback } from "react";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "../firebase";

const SESSION_KEY = "tv_time_session";

function getStoredSession() {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function clearStoredSession() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("tv_time_current_user");
}



function toFirebaseEmail(nickname) {
    const clean = nickname.trim().toLowerCase().replace(/\s+/g, "_");
    if (clean.includes("@")) return clean;
    if (/^[a-z0-9._-]+$/.test(clean)) return `${clean}@tvtime.local`;
    const encoded = Array.from(new TextEncoder().encode(clean))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    return `u_${encoded}@tvtime.local`;
}



function mapFirebaseAuthError(code) {
    switch (code) {
        case "auth/email-already-in-use":
            return "цей нікнейм вже зайнятий!";
        case "auth/weak-password":
            return "пароль має містити щонайменше 6 символів!";
        case "auth/invalid-email":
            return "некоректний нікнейм (використовуйте літери або цифри)!";
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "невірний нікнейм або пароль!";
        case "auth/too-many-requests":
            return "забагато спроб, спробуйте пізніше!";
        case "auth/operation-not-allowed":
            return "у Firebase Console не увімкнено Email/Password!";
        default:
            return `помилка авторизації Firebase (${code || "unknown"})`;
    }
}

export function useAuth() {
    const [user, setUser] = useState(() => getStoredSession());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const saveSession = useCallback((firebaseUser, fallbackNickname) => {
        const sessionData = {
            id: firebaseUser.uid,
            nickname:
                firebaseUser.displayName || fallbackNickname?.trim() || firebaseUser.email?.split("@")[0] || "KRIS",
        };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        setUser(sessionData);
    }, []);

    const verifySession = useCallback(async () => {
        const session = getStoredSession();
        if (!session?.id) return false;

        if (!isFirebaseConfigured) return false;

        try {
            await auth.authStateReady();
            if (!auth.currentUser) {
                clearStoredSession();
                return false;
            }
            return true;
        } catch {
            clearStoredSession();
            return false;
        }
    }, []);

    const register = useCallback(
        async (nickname, password) => {
            setLoading(true);
            setError("");

            if (!isFirebaseConfigured) {
                setError("додати ключові слова у env");
                setLoading(false);
                return false;
            }

            try {
                const email = toFirebaseEmail(nickname);
                const credential = await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                await updateProfile(credential.user, {
                    displayName: nickname.trim(),
                });

                saveSession(credential.user, nickname);
                setLoading(false);
                return true;
            } catch (err) {
                setError(mapFirebaseAuthError(err.code));
                setLoading(false);
                return false;
            }
        },
        [saveSession]
    );

    const login = useCallback(
        async (nickname, password) => {
            setLoading(true);
            setError("");

            if (!isFirebaseConfigured) {
                setError("додати ключі у env");
                setLoading(false);
                return false;
            }

            try {
                const email = toFirebaseEmail(nickname);
                const credential = await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                saveSession(credential.user, nickname);
                setLoading(false);
                return true;
            } catch (err) {
                setError(mapFirebaseAuthError(err.code));
                setLoading(false);
                return false;
            }
        },
        [saveSession]
    );

    const logout = useCallback(async () => {
        clearStoredSession();
        setUser(null);
        if (isFirebaseConfigured) {
            try {
                await signOut(auth);
            } catch {
                return;
            }
        }
    }, []);

    return {
        user,
        loading,
        error,
        setError,
        register,
        login,
        logout,
        verifySession,
    };
}
