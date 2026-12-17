import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

const noop = () => {};

HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    fillRect: noop,
    clearRect: noop,
    strokeRect: noop,
    drawImage: noop,
    fillText: noop,
    measureText: () => ({ width: 0 }),
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    save: noop,
    restore: noop,
    translate: noop,
    scale: noop,
    rotate: noop,
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop,
}));

globalThis.Audio = vi.fn(function () {
    return {
        play: vi.fn(() => Promise.resolve()),
        pause: noop,
        currentTime: 0,
        volume: 1,
    };
});

HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
HTMLMediaElement.prototype.pause = noop;

if (!globalThis.requestAnimationFrame) {
    globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
    globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
}
