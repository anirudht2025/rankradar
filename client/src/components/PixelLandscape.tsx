import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

interface Cloud {
  x: number;
  yRow: number;
  width: number;
  speed: number;
}

interface Star {
  col: number;
  row: number;
  phase: number;
  speed: number;
}

interface Bird {
  x: number;
  yRow: number;
  speed: number;
  phase: number;
}

const CELL = 8;
const GAP = 2;
const STEP = CELL + GAP;

/**
 * Interactive 60fps Pixel-Art Landscape for the Hero section.
 * Renders multi-layer parallax mountains, drifting clouds, twinkling stars,
 * tiny pixel birds, velocity-reactive emerald cursor trails, and click ripples.
 */
export default function PixelLandscape() {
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

    let cols = 0;
    let rows = 0;
    let width = 0;
    let height = 0;
    let trailEnergy = new Float32Array(0);
    let trailEmerald = new Uint8Array(0);

    let stars: Star[] = [];
    let clouds: Cloud[] = [];
    let birds: Bird[] = [];
    const ripples: Ripple[] = [];

    let lastMouseX = -9999;
    let lastMouseY = -9999;
    let mouseSpeed = 0;
    let parallaxTargetX = 0;
    let parallaxTargetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / STEP) + 2;
      rows = Math.ceil(height / STEP) + 2;
      trailEnergy = new Float32Array(cols * rows);
      trailEmerald = new Uint8Array(cols * rows);

      // Seed twinkling sky stars in upper 58%
      const starCount = Math.max(18, Math.floor((cols * rows) / 110));
      stars = Array.from({ length: starCount }, () => ({
        col: Math.floor(Math.random() * cols),
        row: Math.floor(Math.random() * Math.max(4, Math.floor(rows * 0.55))),
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.6,
      }));

      // Seed drifting pixel clouds
      const cloudCount = Math.max(3, Math.floor(cols / 28));
      clouds = Array.from({ length: cloudCount }, (_, i) => ({
        x: (i / cloudCount) * cols + Math.random() * 10,
        yRow: 4 + Math.floor(Math.random() * Math.max(6, Math.floor(rows * 0.28))),
        width: 7 + Math.floor(Math.random() * 8),
        speed: 0.015 + Math.random() * 0.02,
      }));

      // Seed occasional tiny pixel birds
      birds = Array.from({ length: 3 }, () => ({
        x: Math.random() * cols,
        yRow: 6 + Math.floor(Math.random() * Math.max(8, Math.floor(rows * 0.35))),
        speed: 0.045 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const getRidgeHeight = (col: number, layer: number, offsetX: number) => {
      const x = col + offsetX;
      if (layer === 0) {
        // Far ridge
        const h =
          0.34 +
          0.11 * Math.sin(x * 0.055 + 0.4) +
          0.06 * Math.cos(x * 0.12 + 1.1) +
          0.025 * Math.sin(x * 0.27);
        return Math.floor(rows * (1 - h));
      }
      if (layer === 1) {
        // Mid ridge
        const h =
          0.24 +
          0.09 * Math.sin(x * 0.075 + 2.1) +
          0.05 * Math.cos(x * 0.16 + 0.3) +
          0.02 * Math.sin(x * 0.33);
        return Math.floor(rows * (1 - h));
      }
      // Foreground ridge
      const h =
        0.14 +
        0.07 * Math.sin(x * 0.095 + 4.2) +
        0.035 * Math.cos(x * 0.22 + 1.7) +
        0.015 * Math.sin(x * 0.41);
      return Math.floor(rows * (1 - h));
    };

    const handleMouseMove = (e: MouseEvent) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        lastMouseX = -9999;
        lastMouseY = -9999;
        return;
      }

      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;

      if (lastMouseX > -9000) {
        const dx = nx - lastMouseX;
        const dy = ny - lastMouseY;
        mouseSpeed = Math.min(1, Math.hypot(dx, dy) / 28);
      }
      lastMouseX = nx;
      lastMouseY = ny;

      parallaxTargetX = (nx / Math.max(1, width) - 0.5) * 3.2;
      parallaxTargetY = (ny / Math.max(1, height) - 0.5) * 1.4;

      // Ignite cells around cursor with velocity-reactive radius
      const cCol = Math.floor(nx / STEP);
      const cRow = Math.floor(ny / STEP);
      const rad = 3 + Math.round(mouseSpeed * 3);
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const r = cRow + dr;
          const c = cCol + dc;
          if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
          const dist = Math.hypot(dc, dr);
          if (dist <= rad) {
            const falloff = (1 - dist / (rad + 0.5)) * (0.55 + mouseSpeed * 0.45);
            const idx = r * cols + c;
            if (falloff > trailEnergy[idx]) {
              trailEnergy[idx] = Math.min(1, falloff);
              trailEmerald[idx] = dist <= 1.8 || Math.random() < 0.7 ? 1 : 0;
            }
          }
        }
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (reducedMotion) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        return;
      }
      ripples.push({
        x: (e.clientX - rect.left) / STEP,
        y: (e.clientY - rect.top) / STEP,
        radius: 0.5,
        maxRadius: Math.max(cols, rows) * 0.65,
        strength: 1,
      });
    };

    const palette = isDark
      ? {
          farFill: "#0D0D0D",
          farDither: "#141414",
          farCap: "#242424",
          midFill: "#131313",
          midDither: "#1B1B1B",
          midCap: "#2E2E2E",
          nearFill: "#1A1A1A",
          nearDither: "#222222",
          nearCap: "#3D3D3D",
          cloud: "rgba(237, 237, 237, 0.08)",
          star: "rgba(237, 237, 237, ",
          bird: "rgba(16, 185, 129, 0.55)",
          fgHighlight: "rgba(237, 237, 237, ",
          emerald: "rgba(16, 185, 129, ",
        }
      : {
          farFill: "#F4F4F5",
          farDither: "#EAEAEA",
          farCap: "#D4D4D8",
          midFill: "#EAEAEA",
          midDither: "#E2E2E5",
          midCap: "#BDBDC4",
          nearFill: "#DFDFE4",
          nearDither: "#D4D4D8",
          nearCap: "#999999",
          cloud: "rgba(23, 23, 23, 0.07)",
          star: "rgba(23, 23, 23, ",
          bird: "rgba(16, 185, 129, 0.7)",
          fgHighlight: "rgba(23, 23, 23, ",
          emerald: "rgba(16, 185, 129, ",
        };

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Smooth parallax easing
      parallaxX += (parallaxTargetX - parallaxX) * 0.08;
      parallaxY += (parallaxTargetY - parallaxY) * 0.08;
      mouseSpeed *= 0.92;

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].radius += 0.75;
        ripples[i].strength = Math.max(
          0,
          1 - ripples[i].radius / ripples[i].maxRadius,
        );
        if (ripples[i].radius >= ripples[i].maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // 1. Draw twinkling sky stars
      for (const s of stars) {
        const twinkle = reducedMotion
          ? 0.35
          : 0.12 + 0.4 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        const px = s.col * STEP;
        const py = s.row * STEP;
        ctx.fillStyle = `${palette.star}${twinkle.toFixed(2)})`;
        ctx.fillRect(px, py, CELL, CELL);
      }

      // 2. Draw drifting pixel clouds
      for (const cl of clouds) {
        if (!reducedMotion) {
          cl.x += cl.speed;
          if (cl.x - 2 > cols) cl.x = -cl.width - 2;
        }
        const baseCol = Math.floor(cl.x);
        ctx.fillStyle = palette.cloud;
        for (let dc = 0; dc < cl.width; dc++) {
          const c = baseCol + dc;
          if (c < 0 || c >= cols) continue;
          ctx.fillRect(c * STEP, cl.yRow * STEP, CELL, CELL);
          // Stepped cloud top
          if (dc >= 1 && dc < cl.width - 1) {
            ctx.fillRect(c * STEP, (cl.yRow - 1) * STEP, CELL, CELL);
          }
          if (dc >= 2 && dc < cl.width - 3) {
            ctx.fillRect(c * STEP, (cl.yRow - 2) * STEP, CELL, CELL);
          }
        }
      }

      // 3. Draw tiny pixel birds
      for (const b of birds) {
        if (!reducedMotion) {
          b.x += b.speed;
          if (b.x > cols + 4) {
            b.x = -4;
            b.yRow = 5 + Math.floor(Math.random() * Math.max(6, rows * 0.3));
          }
        }
        const bc = Math.floor(b.x);
        const wingUp = Math.sin(time * 7 + b.phase) > 0;
        const wy = wingUp ? -1 : 1;
        ctx.fillStyle = palette.bird;
        if (bc >= 0 && bc < cols) {
          ctx.fillRect(bc * STEP, b.yRow * STEP, CELL, CELL);
        }
        if (bc - 1 >= 0 && bc - 1 < cols) {
          ctx.fillRect((bc - 1) * STEP, (b.yRow + wy) * STEP, CELL, CELL);
        }
        if (bc + 1 >= 0 && bc + 1 < cols) {
          ctx.fillRect((bc + 1) * STEP, (b.yRow + wy) * STEP, CELL, CELL);
        }
      }

      // 4. Draw 3-layer parallax pixel mountains (far -> mid -> near)
      for (let col = 0; col < cols; col++) {
        const farTop = getRidgeHeight(col, 0, parallaxX * 0.35);
        const midTop = getRidgeHeight(col, 1, parallaxX * 0.75);
        const nearTop = getRidgeHeight(col, 2, parallaxX * 1.25);

        const px = col * STEP;

        // Far ridge
        for (let row = Math.max(0, farTop); row < Math.min(rows, midTop); row++) {
          if (row === farTop) ctx.fillStyle = palette.farCap;
          else if ((col + row) % 3 === 0) ctx.fillStyle = palette.farDither;
          else ctx.fillStyle = palette.farFill;
          ctx.fillRect(px, row * STEP, CELL, CELL);
        }

        // Mid ridge
        for (let row = Math.max(0, midTop); row < Math.min(rows, nearTop); row++) {
          if (row === midTop) ctx.fillStyle = palette.midCap;
          else if ((col + row) % 2 === 0 && row < midTop + 4)
            ctx.fillStyle = palette.midDither;
          else ctx.fillStyle = palette.midFill;
          ctx.fillRect(px, row * STEP, CELL, CELL);
        }

        // Near ridge
        for (let row = Math.max(0, nearTop); row < rows; row++) {
          if (row === nearTop) ctx.fillStyle = palette.nearCap;
          else if ((col + row) % 4 === 0 && row < nearTop + 5)
            ctx.fillStyle = palette.nearDither;
          else ctx.fillStyle = palette.nearFill;
          ctx.fillRect(px, row * STEP, CELL, CELL);
        }
      }

      // 5. Render interactive cursor trail & expanding click ripples
      if (!reducedMotion) {
        const hasRipples = ripples.length > 0;
        for (let r = 0; r < rows; r++) {
          const py = r * STEP;
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            let e = trailEnergy[idx];
            let useEmerald = trailEmerald[idx] === 1;

            if (hasRipples) {
              for (const rp of ripples) {
                const dist = Math.hypot(c - rp.x, r - rp.y);
                const band = Math.abs(dist - rp.radius);
                if (band < 1.6) {
                  const wave = (1 - band / 1.6) * rp.strength * 0.9;
                  if (wave > e) {
                    e = wave;
                    useEmerald = true;
                  }
                }
              }
            }

            if (e > 0.02) {
              const alpha = Math.min(0.95, e * 0.9);
              ctx.fillStyle = useEmerald
                ? `${palette.emerald}${alpha.toFixed(2)})`
                : `${palette.fgHighlight}${(alpha * 0.55).toFixed(2)})`;
              ctx.fillRect(c * STEP, py, CELL, CELL);
            }

            if (trailEnergy[idx] > 0) {
              trailEnergy[idx] *= 0.91;
              if (trailEnergy[idx] < 0.015) trailEnergy[idx] = 0;
            }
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
    window.addEventListener("click", handleClick, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
