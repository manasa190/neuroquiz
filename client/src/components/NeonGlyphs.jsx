import { useEffect, useRef } from "react";
import "./NeonGlyphs.css";

const DEFAULT_COLORS = ["#a6f3fa", "#ea6fe0", "#6fd6f7", "#d351b6", "#5aaef0"];
const DEFAULT_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+=<>?!";

export default function NeonGlyphs({
  colors = DEFAULT_COLORS,
  characters = DEFAULT_CHARACTERS,
  density = 0.46,
  speed = 0.38,
  glow = 1.15,
  mouseInteraction = true,
  burstOnClick = true,
  className = "",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;

    const glyphs = [];
    const bursts = [];
    const pointer = { x: -1000, y: -1000 };
    const palette = Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS;
    const alphabet = [...(characters || DEFAULT_CHARACTERS)];
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const cell = 34;
      const count = Math.min(260, Math.ceil((width * height) / (cell * cell) * density));
      glyphs.length = 0;
      for (let i = 0; i < count; i++) {
        glyphs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          char: alphabet[Math.floor(Math.random() * alphabet.length)],
          color: palette[Math.floor(Math.random() * palette.length)],
          size: 10 + Math.random() * 12,
          alpha: 0.16 + Math.random() * 0.54,
          phase: Math.random() * Math.PI * 2,
          drift: 0.12 + Math.random() * 0.55,
          change: Math.random() * 2,
        });
      }
    };

    const onMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => { pointer.x = -1000; pointer.y = -1000; };
    const onClick = (event) => {
      if (!burstOnClick) return;
      const rect = canvas.getBoundingClientRect();
      bursts.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, age: 0 });
      if (bursts.length > 4) bursts.shift();
    };

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const delta = Math.min(0.05, previous ? (now - previous) / 1000 : 0.016);
      previous = now;
      context.clearRect(0, 0, width, height);
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (const glyph of glyphs) {
        glyph.phase += delta * speed * glyph.drift;
        glyph.y -= delta * speed * glyph.drift * 8;
        if (glyph.y < -24) { glyph.y = height + 24; glyph.x = Math.random() * width; }
        if (glyph.change < now / 1000) {
          glyph.char = alphabet[Math.floor(Math.random() * alphabet.length)];
          glyph.change = now / 1000 + 1.2 + Math.random() * 3.8;
        }

        let influence = 0;
        if (mouseInteraction) {
          const distance = Math.hypot(glyph.x - pointer.x, glyph.y - pointer.y);
          influence = Math.max(0, 1 - distance / 150);
        }
        const pulse = 0.72 + Math.sin(glyph.phase * 2 + glyph.size) * 0.28;
        const alpha = Math.min(0.95, glyph.alpha * pulse + influence * 0.5);
        context.globalAlpha = alpha;
        context.fillStyle = glyph.color;
        context.shadowColor = glyph.color;
        context.shadowBlur = (8 + influence * 18) * glow;
        context.font = `500 ${glyph.size + influence * 4}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillText(glyph.char, glyph.x, glyph.y);
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i];
        burst.age += delta;
        if (burst.age > 1.2) { bursts.splice(i, 1); continue; }
        const radius = burst.age * 180;
        context.globalAlpha = (1 - burst.age / 1.2) * 0.8;
        context.strokeStyle = palette[i % palette.length];
        context.shadowColor = context.strokeStyle;
        context.shadowBlur = 20 * glow;
        context.lineWidth = 2;
        context.beginPath();
        context.arc(burst.x, burst.y, radius, 0, Math.PI * 2);
        context.stroke();
        for (let j = 0; j < 8; j++) {
          const angle = j * Math.PI / 4;
          const x = burst.x + Math.cos(angle) * radius;
          const y = burst.y + Math.sin(angle) * radius;
          context.fillStyle = palette[j % palette.length];
          context.fillText(alphabet[(j + i) % alphabet.length], x, y);
        }
      }
      context.globalAlpha = 1;
      context.shadowBlur = 0;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [colors, characters, density, speed, glow, mouseInteraction, burstOnClick]);

  return (
    <div className={`neon-glyphs-container ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} className="neon-glyphs-canvas" />
    </div>
  );
}
