import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

interface ActiveCell {
  col: number;
  row: number;
  energy: number;
  isEmerald: boolean;
}

const CELL = 8;
const GAP = 2;
const STEP = CELL + GAP;

/**
 * Full-viewport ambient pixel grid canvas.
 * Renders only active/energized cells for zero lag: decaying emerald +
 * monochrome cursor trails and subtle ambient twinkling telemetry pixels.
 */
export default function PixelGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let cols = 0;
    let rows = 0;

    // Sparse map of only active/energized cells for zero lag
    const activeCells = new Map<number, ActiveCell>();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / STEP) + 1;
      rows = Math.ceil(height * 1 / STEP) + 1;
      activeCells.clear();
    };

    const energize = (col: number, row: number, energy: number, isEmerald: boolean) => {
      if (col < 0 || col >= cols || row < 0 || row >= rows) return;
      const key = row * cols + col;
      const existing = activeCells.get(key);
      if (!existing || energy > existing.energy) {
        activeCells.set(key, { col, row, energy, isEmerald });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      const cCol = Math.floor(e.clientX / STEP);
      const cRow = Math.floor(e.clientY / STEP);
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const dist = Math.hypot(dc, dr);
          const energy = dist === 0 ? 0.55 : dist <= 1 ? 0.3 : 0.16;
          energize(cCol + dc, cRow + dr, energy, dist <= 1 && Math.random() < 0.72);
        }
      }
    };

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion) {
        // Subtle ambient twinkling grid cells
        if (frame % 10 === 0 && cols > 0 && rows > 0) {
          const col = Math.floor(Math.random() * cols);
          const row = Math.floor(Math.random() * rows);
          energize(col, row, 0.22 + Math.random() * 0.18, Math.random() < 0.45);
        }

        for (const [key, cell] of activeCells) {
          const alpha = cell.energy * (isDark ? 0.48 : 0.35);
          ctx.fillStyle = cell.isEmerald
            ? `rgba(16, 185, 129, ${alpha.toFixed(3)})`
            : isDark
              ? `rgba(237, 237, 237, ${(alpha * 0.45).toFixed(3)})`
              : `rgba(23, 23, 23, ${(alpha * 0.35).toFixed(3)})`;

          ctx.fillRect(cell.col * STEP, cell.row * STEP, CELL, CELL);

          cell.energy *= 0.92;
          if (cell.energy < 0.015) {
            activeCells.delete(key);
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    render();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
