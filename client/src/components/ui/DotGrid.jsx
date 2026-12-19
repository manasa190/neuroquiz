import { useEffect, useRef } from "react";
import "./DotGrid.css";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function parseColor(hex) {
  const value = hex.replace("#", "");
  const normalized =
    value.length === 3
      ? value.split("").map((part) => part + part).join("")
      : value;
  const number = Number.parseInt(normalized, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

export default function DotGrid({
  dotSize = 2,
  gap = 22,
  baseColor = "#829188",
  activeColor = "#a8845c",
  proximity = 150,
  strength = 18,
  shockRadius = 360,
  shockStrength = 14,
  glow = 0.6,
  opacity = 0.32,
  intro = true,
  mouseInteraction = true,
  clickShock = true,
  background = false,
  className = "",
  style,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const bounds = { width: 0, height: 0, left: 0, top: 0, ratio: 1 };
    const pointer = {
      x: -10000,
      y: -10000,
      targetX: -10000,
      targetY: -10000,
      inside: false,
    };
    const shocks = [];
    const base = parseColor(baseColor);
    const active = parseColor(activeColor);
    let frameId = 0;
    let introStarted = 0;

    const schedule = () => {
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      bounds.width = Math.max(1, rect.width);
      bounds.height = Math.max(1, rect.height);
      bounds.left = rect.left;
      bounds.top = rect.top;
      bounds.ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bounds.width * bounds.ratio);
      canvas.height = Math.round(bounds.height * bounds.ratio);
      context.setTransform(bounds.ratio, 0, 0, bounds.ratio, 0, 0);
      schedule();
    };

    const draw = (now) => {
      frameId = 0;
      context.clearRect(0, 0, bounds.width, bounds.height);

      const spacing = Math.max(8, gap);
      const startX = spacing / 2;
      const startY = spacing / 2;
      const introProgress =
        intro && !reducedMotion
          ? clamp((now - introStarted) / 1100, 0, 1)
          : 1;
      const introFront =
        introProgress * Math.hypot(bounds.width, bounds.height) * 0.8;
      let pointerMoving = false;

      pointer.x += (pointer.targetX - pointer.x) * 0.16;
      pointer.y += (pointer.targetY - pointer.y) * 0.16;
      if (
        Math.abs(pointer.targetX - pointer.x) > 0.5 ||
        Math.abs(pointer.targetY - pointer.y) > 0.5
      ) {
        pointerMoving = true;
      }

      for (let x = startX; x < bounds.width; x += spacing) {
        for (let y = startY; y < bounds.height; y += spacing) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          const influence =
            mouseInteraction && distance < proximity
              ? (1 - distance / proximity) ** 2
              : 0;
          let offsetX = 0;
          let offsetY = 0;
          let energy = influence * 0.68;

          if (influence > 0 && distance > 0) {
            const displacement = influence * strength;
            offsetX += (dx / distance) * displacement;
            offsetY += (dy / distance) * displacement;
          }

          for (const shock of shocks) {
            const age = (now - shock.started) / 1000;
            const radius = age * (shockRadius / 0.9);
            const shockDistance = Math.hypot(x - shock.x, y - shock.y);
            const band = Math.abs(shockDistance - radius);
            const strengthAtTime = Math.max(0, 1 - age / 0.9);
            if (band < 48 && strengthAtTime > 0) {
              const wave = (1 - band / 48) * strengthAtTime;
              energy = Math.max(energy, wave);
              if (shockDistance > 0) {
                const direction = shockDistance > radius ? 1 : -1;
                offsetX += ((x - shock.x) / shockDistance) * wave * shockStrength * direction;
                offsetY += ((y - shock.y) / shockDistance) * wave * shockStrength * direction;
              }
            }
          }

          if (introProgress < 1) {
            const distanceFromCenter = Math.hypot(
              x - bounds.width / 2,
              y - bounds.height / 2,
            );
            const reveal = clamp((introFront - distanceFromCenter) / 55, 0, 1);
            energy = Math.max(energy, Math.sin(reveal * Math.PI) * 0.32);
          }

          for (let index = shocks.length - 1; index >= 0; index -= 1) {
            if ((now - shocks[index].started) / 1000 > 0.9) shocks.splice(index, 1);
          }

          const mix = clamp(energy, 0, 1);
          const red = Math.round(base[0] + (active[0] - base[0]) * mix);
          const green = Math.round(base[1] + (active[1] - base[1]) * mix);
          const blue = Math.round(base[2] + (active[2] - base[2]) * mix);
          const radius = dotSize * (1 + energy * glow);
          context.beginPath();
          context.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
          context.fillStyle = `rgba(${red},${green},${blue},${opacity * (0.65 + energy * 0.35)})`;
          context.fill();
        }
      }

      if (
        pointerMoving ||
        shocks.length > 0 ||
        (intro && !reducedMotion && introProgress < 1)
      ) {
        schedule();
      }
    };

    const onPointerMove = (event) => {
      if (!mouseInteraction) return;
      bounds.left = canvas.getBoundingClientRect().left;
      bounds.top = canvas.getBoundingClientRect().top;
      pointer.targetX = event.clientX - bounds.left;
      pointer.targetY = event.clientY - bounds.top;
      if (!pointer.inside) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
        pointer.inside = true;
      }
      schedule();
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.x = -10000;
      pointer.y = -10000;
      pointer.targetX = -10000;
      pointer.targetY = -10000;
      schedule();
    };

    const onPointerDown = (event) => {
      if (!clickShock || reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      shocks.push({ x, y, started: performance.now() });
      if (shocks.length > 4) shocks.shift();
      schedule();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    canvas.addEventListener("pointerleave", onPointerLeave);
    introStarted = performance.now();
    resize();

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("blur", onPointerLeave);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [
    activeColor,
    baseColor,
    clickShock,
    dotSize,
    gap,
    glow,
    intro,
    mouseInteraction,
    opacity,
    proximity,
    shockRadius,
    shockStrength,
    strength,
  ]);

  return (
    <div
      className={`dot-grid${background ? " dot-grid--background" : ""} ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="dot-grid__canvas" />
    </div>
  );
}
