import { useEffect, useRef } from "react";

const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const LERP_SPEED = 0.08;
const OFFSCREEN = { x: -9999, y: -9999 };
const GRID_ACCENT = { r: 129, g: 148, b: 125, a: 0.85 };

const lerp = (start, end, amount) => start + (end - start) * amount;

function colorBetween(start, end, amount) {
  const r = Math.round(lerp(start.r, end.r, amount));
  const g = Math.round(lerp(start.g, end.g, amount));
  const b = Math.round(lerp(start.b, end.b, amount));
  const a = lerp(start.a, end.a, amount);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

export default function KineticGrid({ targetRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const surface = targetRef?.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !surface || !context) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mouse = { ...OFFSCREEN };
    const targetMouse = { ...OFFSCREEN };
    const ripples = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let pointerInside = false;
    let pixelRatio = 1;

    const draw = (now) => {
      context.clearRect(0, 0, width, height);

      for (let x = 14; x < width; x += 28) {
        for (let y = 14; y < height; y += 28) {
          context.beginPath();
          context.arc(x, y, 0.7, 0, Math.PI * 2);
          context.fillStyle = "rgba(32,51,47,0.045)";
          context.fill();
        }
      }

      const cols = Math.max(2, Math.ceil(width / CELL_SIZE)) + 1;
      const rows = Math.max(2, Math.ceil(height / CELL_SIZE)) + 1;
      const cellWidth = width / (cols - 1);
      const cellHeight = height / (rows - 1);
      const points = [];
      const proximity = [];

      for (let row = 0; row < rows; row += 1) {
        points[row] = [];
        proximity[row] = [];
        for (let col = 0; col < cols; col += 1) {
          const x = col * cellWidth;
          const y = row * cellHeight;
          const edgePin =
            Math.min(col / 1.5, (cols - 1 - col) / 1.5, 1) ** 2 *
            Math.min(row / 1.5, (rows - 1 - row) / 1.5, 1) ** 2;
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const distance = Math.hypot(dx, dy);
          const active =
            Math.max(0, 1 - distance / INFLUENCE_RADIUS) * edgePin;
          let offsetX = 0;
          let offsetY = 0;

          for (const ripple of ripples) {
            const rippleDx = x - ripple.x;
            const rippleDy = y - ripple.y;
            const rippleDistance = Math.hypot(rippleDx, rippleDy);
            const difference = rippleDistance - ripple.radius;
            if (Math.abs(difference) < 55) {
              const strength =
                (1 - Math.abs(difference) / 55) *
                ripple.opacity *
                18 *
                edgePin;
              const angle = Math.atan2(rippleDy, rippleDx);
              const direction = difference < 0 ? 1 : -1;
              offsetX += Math.cos(angle) * strength * direction;
              offsetY += Math.sin(angle) * strength * direction;
            }
          }

          if (distance < INFLUENCE_RADIUS && distance > 0 && edgePin > 0) {
            const falloff = (1 - distance / INFLUENCE_RADIUS) ** 2;
            const warp =
              falloff * Math.min(1, distance / 60) * MAX_WARP * edgePin;
            const angle = Math.atan2(dy, dx);
            points[row][col] = {
              x: x - Math.cos(angle) * warp + offsetX,
              y: y - Math.sin(angle) * warp + offsetY,
            };
          } else {
            points[row][col] = { x: x + offsetX, y: y + offsetY };
          }
          proximity[row][col] = active;
        }
      }

      const drawSegment = (first, second, firstActive, secondActive) => {
        const average = (firstActive + secondActive) / 2;
        const smooth = average * average * (3 - 2 * average);
        context.beginPath();
        context.moveTo(first.x, first.y);
        context.lineTo(second.x, second.y);
        context.strokeStyle = colorBetween(
          { r: 32, g: 51, b: 47, a: 0.075 },
          GRID_ACCENT,
          smooth,
        );
        context.lineWidth = lerp(0.8, 1.5, smooth);
        context.stroke();
      };

      context.lineCap = "butt";
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols - 1; col += 1) {
          drawSegment(
            points[row][col],
            points[row][col + 1],
            proximity[row][col],
            proximity[row][col + 1],
          );
        }
      }
      for (let col = 0; col < cols; col += 1) {
        for (let row = 0; row < rows - 1; row += 1) {
          drawSegment(
            points[row][col],
            points[row + 1][col],
            proximity[row][col],
            proximity[row + 1][col],
          );
        }
      }

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const point = points[row][col];
          const active = proximity[row][col];
          const smooth = active * active * (3 - 2 * active);
          const radius = lerp(1.3, 2.8, smooth);
          if (smooth > 0.3) {
            const glowRadius = radius + lerp(0, 6, (smooth - 0.3) / 0.7);
            const glow = context.createRadialGradient(
              point.x,
              point.y,
              radius * 0.5,
              point.x,
              point.y,
              glowRadius,
            );
            glow.addColorStop(0, `rgba(129,148,125,${(smooth * 0.3).toFixed(3)})`);
            glow.addColorStop(1, "rgba(129,148,125,0)");
            context.beginPath();
            context.arc(point.x, point.y, glowRadius, 0, Math.PI * 2);
            context.fillStyle = glow;
            context.fill();
          }

          context.beginPath();
          context.arc(point.x, point.y, radius, 0, Math.PI * 2);
          context.fillStyle = colorBetween(
            { r: 32, g: 51, b: 47, a: 0.14 },
            { ...GRID_ACCENT, a: 1 },
            smooth,
          );
          context.fill();
        }
      }

      for (let index = ripples.length - 1; index >= 0; index -= 1) {
        const ripple = ripples[index];
        const age = (now - ripple.born) / 1000;
        ripple.radius = age * 400;
        ripple.opacity = Math.max(0, 1 - age * 1.2);
        if (ripple.opacity <= 0) {
          ripples.splice(index, 1);
          continue;
        }
        context.beginPath();
        context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
        context.strokeStyle = `rgba(129,148,125,${(ripple.opacity * 0.22).toFixed(3)})`;
        context.lineWidth = 1.5;
        context.stroke();
      }
    };

    const animate = (now) => {
      animationFrame = 0;
      mouse.x = lerp(mouse.x, targetMouse.x, LERP_SPEED);
      mouse.y = lerp(mouse.y, targetMouse.y, LERP_SPEED);
      draw(now);

      const isMoving =
        Math.abs(mouse.x - targetMouse.x) > 0.5 ||
        Math.abs(mouse.y - targetMouse.y) > 0.5;
      if (isMoving || ripples.length > 0) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const scheduleDraw = () => {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const resize = () => {
      const bounds = surface.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      scheduleDraw();
    };

    const localPoint = (event) => {
      const bounds = surface.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const onPointerMove = (event) => {
      if (prefersReducedMotion) return;
      const point = localPoint(event);
      if (!pointerInside) {
        mouse.x = point.x;
        mouse.y = point.y;
        pointerInside = true;
      }
      targetMouse.x = point.x;
      targetMouse.y = point.y;
      scheduleDraw();
    };
    const onPointerLeave = () => {
      pointerInside = false;
      mouse.x = OFFSCREEN.x;
      mouse.y = OFFSCREEN.y;
      targetMouse.x = OFFSCREEN.x;
      targetMouse.y = OFFSCREEN.y;
      scheduleDraw();
    };
    const onClick = (event) => {
      if (prefersReducedMotion) return;
      const point = localPoint(event);
      ripples.push({ ...point, radius: 0, opacity: 1, born: performance.now() });
      if (ripples.length > 4) ripples.shift();
      scheduleDraw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    surface.addEventListener("pointermove", onPointerMove);
    surface.addEventListener("pointerleave", onPointerLeave);
    surface.addEventListener("click", onClick);
    resize();

    return () => {
      observer.disconnect();
      surface.removeEventListener("pointermove", onPointerMove);
      surface.removeEventListener("pointerleave", onPointerLeave);
      surface.removeEventListener("click", onClick);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, [targetRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
