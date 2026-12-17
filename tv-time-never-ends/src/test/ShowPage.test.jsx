import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ShowPage from "../pages/ShowPage/index.jsx";

const mockNavigate = vi.fn();
const mockSaveScore = vi.fn();

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: "1", nickname: "KRIS" },
    }),
}));

vi.mock("../hooks/useScores", () => ({
    useScores: () => ({
        scores: [{ id: "1", nickname: "KRIS", score: 12 }],
        saveScore: mockSaveScore,
    }),
}));

describe("ShowPage and ShowManager", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("accumulates score from tv-score events and saves on early finish", () => {
        render(
            <MemoryRouter>
                <ShowPage />
            </MemoryRouter>
        );

        expect(screen.getByText(/KRIS \| SCORE: 0/)).toBeInTheDocument();

        act(() => {
            window.dispatchEvent(new CustomEvent("tv-score", { detail: 4 }));
        });
        expect(screen.getByText(/KRIS \| SCORE: 4/)).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "ЗАВЕРШИТИ" }));

        expect(mockSaveScore).toHaveBeenCalledWith("KRIS", 4);
        expect(screen.getByText("THAT'S THE SHOW!")).toBeInTheDocument();
        expect(screen.getByText("ТАБЛИЦЯ РЕКОРДІВ")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "В ХАБ" }));
        expect(mockNavigate).toHaveBeenCalledWith("/hub");
    });
});
