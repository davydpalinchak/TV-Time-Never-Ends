import { useState, useCallback, useEffect } from "react";
import {
    collection,
    getDocs,
    addDoc,
    query,
    orderBy,
    limit,
    serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase";

const SCORES_COLLECTION = "scores";

export function useScores() {
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchScores = useCallback(async () => {
        if (!isFirebaseConfigured) return [];

        setLoading(true);
        setError("");

        try {
            const scoresQuery = query(
                collection(db, SCORES_COLLECTION),
                orderBy("score", "desc"),
                limit(10)
            );
            const snapshot = await getDocs(scoresQuery);
            const list = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setScores(list);
            return list;
        } catch {
            setError("Не вдалося завантажити рекорди з Firebase");
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const saveScore = useCallback(
        async (nickname, score) => {
            if (!isFirebaseConfigured) return [];

            setLoading(true);
            setError("");

            try {
                await addDoc(collection(db, SCORES_COLLECTION), {
                    nickname: nickname || "GUEST",
                    score: Number(score) || 0,
                    date: new Date().toISOString().slice(0, 10),
                    createdAt: serverTimestamp(),
                });

                return await fetchScores();
            } catch {
                setError("Не вдалося зберегти рекорд у Firebase");
                return [];
            } finally {
                setLoading(false);
            }
        },
        [fetchScores]
    );

    useEffect(() => {
        fetchScores();
    }, [fetchScores]);

    return {
        scores,
        loading,
        error,
        fetchScores,
        saveScore,
    };
}
