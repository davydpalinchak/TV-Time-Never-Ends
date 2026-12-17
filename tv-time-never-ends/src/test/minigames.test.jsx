import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChannelSwitcher from "../pages/ShowPage/minigames/ChannelSwitcher.jsx";
import HitTheBall from "../pages/ShowPage/minigames/HitTheBall.jsx";
import RhythmGame from "../pages/ShowPage/minigames/RhythmGame.jsx";
import ShootingGallery from "../pages/ShowPage/minigames/ShootingGallery.jsx";

describe("Minigames", () => {
    it("ChannelSwitcher switches channels and dispatches tv-score on match", () => {
        const scoreSpy = vi.fn();
        window.addEventListener("tv-score", scoreSpy);

        render(<ChannelSwitcher />);
        expect(screen.getByText("CHANNEL SWITCHER")).toBeInTheDocument();

        act(() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
            window.dispatchEvent(
                new KeyboardEvent("keydown", { key: "z", code: "KeyZ" })
            );
        });

        expect(scoreSpy).toHaveBeenCalled();
        window.removeEventListener("tv-score", scoreSpy);
    });

    it("HitTheBall renders and handles Z key swing", () => {
        render(<HitTheBall />);
        expect(screen.getByText("Відбий м'яч клавішею Z!")).toBeInTheDocument();
        expect(screen.getByText("TIME: 7")).toBeInTheDocument();

        act(() => {
            window.dispatchEvent(
                new KeyboardEvent("keydown", { key: "z", code: "KeyZ" })
            );
        });

        expect(screen.getByText("SCORE: 0")).toBeInTheDocument();
    });

    it("RhythmGame renders canvas and handles Z key press", () => {
        const { container } = render(<RhythmGame />);
        expect(screen.getByText("RHYTHM GAME")).toBeInTheDocument();
        expect(container.querySelector("canvas")).toBeInTheDocument();

        act(() => {
            window.dispatchEvent(
                new KeyboardEvent("keydown", { key: "z", code: "KeyZ" })
            );
        });
    });

    it("ShootingGallery renders canvas and handles click", () => {
        const { container } = render(<ShootingGallery />);
        expect(screen.getByText("SHOOTING GALLERY")).toBeInTheDocument();
        const canvas = container.querySelector("canvas");
        expect(canvas).toBeInTheDocument();

        fireEvent.click(canvas, { clientX: 120, clientY: 100 });
    });
});
