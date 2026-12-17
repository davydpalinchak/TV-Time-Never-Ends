import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "../App.jsx";

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => ({
        user: null,
        loading: false,
        error: "",
        setError: vi.fn(),
        register: vi.fn(),
        login: vi.fn(),
        logout: vi.fn(),
        verifySession: vi.fn().mockResolvedValue(false),
    }),
}));

describe("App routing", () => {
    it("renders LoginPage on /", () => {
        render(
            <MemoryRouter initialEntries={["/"]}>
                <App />
            </MemoryRouter>
        );
        expect(screen.getByText("TV Time Never Ends")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "РЕЄСТРАЦІЯ" })).toBeInTheDocument();
    });

    it("renders InstructionsPage on /instructions", () => {
        render(
            <MemoryRouter initialEntries={["/instructions"]}>
                <App />
            </MemoryRouter>
        );
        expect(screen.getByAltText("Інструкція")).toBeInTheDocument();
    });

    it("renders NotFoundPage on unknown route", () => {
        render(
            <MemoryRouter initialEntries={["/unknown-channel"]}>
                <App />
            </MemoryRouter>
        );
        expect(screen.getByText("404")).toBeInTheDocument();
        expect(screen.getByText("КАНАЛ НЕ ЗНАЙДЕНО")).toBeInTheDocument();
    });

    it("redirects unauthenticated user from /hub to /", () => {
        render(
            <MemoryRouter initialEntries={["/hub"]}>
                <App />
            </MemoryRouter>
        );
        expect(screen.getByRole("button", { name: "РЕЄСТРАЦІЯ" })).toBeInTheDocument();
    });
});
