import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute.jsx";

const mockUseAuth = vi.fn();

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => mockUseAuth(),
}));

describe("ProtectedRoute", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("redirects to / when user is not logged in", () => {
        mockUseAuth.mockReturnValue({
            user: null,
            verifySession: vi.fn(),
        });

        render(
            <MemoryRouter initialEntries={["/hub"]}>
                <Routes>
                    <Route path="/" element={<div>Login Screen</div>} />
                    <Route
                        path="/hub"
                        element={
                            <ProtectedRoute>
                                <div>Protected Hub</div>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText("Login Screen")).toBeInTheDocument();
    });

    it("renders children when verifySession returns true", async () => {
        mockUseAuth.mockReturnValue({
            user: { id: "1", nickname: "KRIS" },
            verifySession: vi.fn().mockResolvedValue(true),
        });

        render(
            <MemoryRouter initialEntries={["/hub"]}>
                <Routes>
                    <Route path="/" element={<div>Login Screen</div>} />
                    <Route
                        path="/hub"
                        element={
                            <ProtectedRoute>
                                <div>Protected Hub</div>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText("Protected Hub")).toBeInTheDocument();
        });
    });

    it("redirects to / when verifySession returns false", async () => {
        mockUseAuth.mockReturnValue({
            user: { id: "1", nickname: "KRIS" },
            verifySession: vi.fn().mockResolvedValue(false),
        });

        render(
            <MemoryRouter initialEntries={["/hub"]}>
                <Routes>
                    <Route path="/" element={<div>Login Screen</div>} />
                    <Route
                        path="/hub"
                        element={
                            <ProtectedRoute>
                                <div>Protected Hub</div>
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText("Login Screen")).toBeInTheDocument();
        });
    });
});
