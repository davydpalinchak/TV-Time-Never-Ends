import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HubPage from "../pages/HubPage/index.jsx";

const mockNavigate = vi.fn();
const mockLogout = vi.fn();
const mockFetchScores = vi.fn();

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
        logout: mockLogout,
    }),
}));

vi.mock("../hooks/useScores", () => ({
    useScores: () => ({
        scores: [
            { id: "s1", nickname: "TENNA", score: 24 },
            { id: "s2", nickname: "KRIS", score: 18 },
        ],
        loading: false,
        fetchScores: mockFetchScores,
    }),
}));

describe("HubPage and GameCanvas", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders user nickname, canvas, and opens leaderboard modal", () => {
        const { container } = render(
            <MemoryRouter>
                <HubPage />
            </MemoryRouter>
        );

        expect(screen.getByText("KRIS")).toBeInTheDocument();
        expect(container.querySelector("canvas")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "РЕКОРДИ" }));
        expect(mockFetchScores).toHaveBeenCalled();
        expect(screen.getByText("ТАБЛИЦЯ РЕКОРДІВ")).toBeInTheDocument();
        expect(screen.getByText("#1 TENNA")).toBeInTheDocument();
        expect(screen.getByText("24 PTS")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "ЗАКРИТИ" }));
        expect(screen.queryByText("ТАБЛИЦЯ РЕКОРДІВ")).not.toBeInTheDocument();
    });

    it("logs out and navigates to / on ВИЙТИ click", () => {
        render(
            <MemoryRouter>
                <HubPage />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole("button", { name: "ВИЙТИ" }));
        expect(mockLogout).toHaveBeenCalled();
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
    });
});
