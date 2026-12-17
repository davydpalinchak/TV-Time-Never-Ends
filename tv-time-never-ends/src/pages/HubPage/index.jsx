import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useScores } from "../../hooks/useScores";
import GameCanvas from "./GameCanvas.jsx";
import styles from "./HubPage.module.css";

export default function HubPage() {
    const { user, logout } = useAuth();
    const { scores, loading, fetchScores } = useScores();
    const [showScores, setShowScores] = useState(false);
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/", { replace: true });
    }

    function toggleScores() {
        if (!showScores) {
            fetchScores();
        }
        setShowScores((prev) => !prev);
    }

    return (
        <div className={styles["game-container"]}>
            <div className={styles["hub-user-bar"]}>
                <span>{user?.nickname}</span>
                <button type="button" onClick={toggleScores}>
                    РЕКОРДИ
                </button>
                <button type="button" onClick={handleLogout}>
                    ВИЙТИ
                </button>
            </div>

            {showScores && (
                <div className={styles["scores-modal-backdrop"]} onClick={toggleScores}>
                    <div
                        className={styles["scores-modal"]}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className={styles["scores-title"]}>ТАБЛИЦЯ РЕКОРДІВ</h2>
                        {loading ? (
                            <p className={styles["scores-empty"]}>ЗАВАНТАЖЕННЯ...</p>
                        ) : (
                            <div className={styles["scores-list"]}>
                                {scores.slice(0, 5).map((item, idx) => (
                                    <div
                                        key={item.id || idx}
                                        className={styles["scores-row"]}
                                    >
                                        <span>
                                            #{idx + 1} {item.nickname}
                                        </span>
                                        <span>{item.score} PTS</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button
                            type="button"
                            className={styles["scores-close-btn"]}
                            onClick={toggleScores}
                        >
                            ЗАКРИТИ
                        </button>
                    </div>
                </div>
            )}

            <GameCanvas />
        </div>
    );
}
