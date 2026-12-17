import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import InstructionsPage from "../pages/InstructionsPage.jsx";
import NotFoundPage from "../pages/NotFoundPage/NotFoundPage.jsx";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe("InstructionsPage and NotFoundPage", () => {
    it("renders InstructionsPage and navigates back to /", () => {
        render(
            <MemoryRouter>
                <InstructionsPage />
            </MemoryRouter>
        );

        expect(screen.getByAltText("Інструкція")).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole("button", { name: "ПОВЕРНУТИСЬ ДО РЕЄСТРАЦІЇ" })
        );
        expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    it("renders NotFoundPage and navigates back to /", () => {
        render(
            <MemoryRouter>
                <NotFoundPage />
            </MemoryRouter>
        );

        expect(screen.getByText("404")).toBeInTheDocument();
        expect(screen.getByText("КАНАЛ НЕ ЗНАЙДЕНО")).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole("button", { name: "ПОВЕРНУТИСЬ НА ГОЛОВНУ" })
        );
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
    });
});
