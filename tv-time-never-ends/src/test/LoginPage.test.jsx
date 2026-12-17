import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "../pages/LoginPage/LoginPage.jsx";

const mockNavigate = vi.fn();
const mockRegister = vi.fn();
const mockLogin = vi.fn();
const mockSetError = vi.fn();
const mockUseAuth = vi.fn();

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual("react-router-dom");
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

vi.mock("../hooks/useAuth", () => ({
    useAuth: () => mockUseAuth(),
}));

describe("LoginPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseAuth.mockReturnValue({
            register: mockRegister,
            login: mockLogin,
            loading: false,
            error: "",
            setError: mockSetError,
        });
    });

    it("switches between register and login modes", () => {
        render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );

        expect(screen.getByText("реєстрація нового учасника")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "ВХІД" }));
        expect(mockSetError).toHaveBeenCalledWith("");
        expect(screen.getByText("вхід в акаунт учасника")).toBeInTheDocument();
    });

    it("submits registration and navigates to /hub on success", async () => {
        mockRegister.mockResolvedValue(true);

        render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );

        fireEvent.change(screen.getByPlaceholderText("Введіть ваш нік..."), {
            target: { value: "kris" },
        });
        fireEvent.change(screen.getByPlaceholderText("Введіть пароль..."), {
            target: { value: "123456" },
        });
        fireEvent.click(screen.getByRole("button", { name: "ЗАРЕЄСТРУВАТИСЬ І ПОЧАТИ" }));

        await waitFor(() => {
            expect(mockRegister).toHaveBeenCalledWith("kris", "123456");
            expect(mockNavigate).toHaveBeenCalledWith("/hub");
        });
    });

    it("submits login when switched to login tab", async () => {
        mockLogin.mockResolvedValue(true);

        render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole("button", { name: "ВХІД" }));
        fireEvent.change(screen.getByPlaceholderText("Введіть ваш нік..."), {
            target: { value: "tenna" },
        });
        fireEvent.change(screen.getByPlaceholderText("Введіть пароль..."), {
            target: { value: "secret1" },
        });
        fireEvent.click(screen.getByRole("button", { name: "УВІЙТИ В ШОУ" }));

        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith("tenna", "secret1");
            expect(mockNavigate).toHaveBeenCalledWith("/hub");
        });
    });

    it("displays error message and navigates to instructions", () => {
        mockUseAuth.mockReturnValue({
            register: mockRegister,
            login: mockLogin,
            loading: false,
            error: "Невірний нікнейм або пароль!",
            setError: mockSetError,
        });

        render(
            <MemoryRouter>
                <LoginPage />
            </MemoryRouter>
        );

        expect(screen.getByText("Невірний нікнейм або пароль!")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "ІНСТРУКЦІЯ" }));
        expect(mockNavigate).toHaveBeenCalledWith("/instructions");
    });
});
