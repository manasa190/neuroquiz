import { useEffect, useRef } from "react";

export default function LazyFloatPool({ height = "100%", interactive = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 1;
    let heightPx = 1;
    let frame = 0;
    let start = performance.now();
    const ripples = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      heightPx = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(heightPx * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pointer = (event) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      ripples.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, age: 0 });
      if (ripples.length > 16) ripples.shift();
    };

    const draw = (now) => {
      const time = (now - start) / 1000;
      ctx.clearRect(0, 0, width, heightPx);

      const inset = Math.max(18, Math.min(width, heightPx) * 0.055);
      const poolW = width - inset * 2;
      const poolH = heightPx - inset * 2;

      const water = ctx.createLinearGradient(0, 0, width, heightPx);
      water.addColorStop(0, "#72cfe0");
      water.addColorStop(0.52, "#67b9c9");
      water.addColorStop(1, "#8aafbf");
      ctx.fillStyle = water;
      ctx.fillRect(0, 0, width, heightPx);

      ctx.save();
      ctx.beginPath();
      ctx.rect(inset, inset, poolW, poolH);
      ctx.clip();

      const tile = 54;
      for (let y = inset - tile; y < heightPx - inset + tile; y += tile) {
        for (let x = inset - tile; x < width - inset + tile; x += tile) {
          const row = Math.floor((y - inset) / tile);
          const col = Math.floor((x - inset) / tile);
          ctx.fillStyle = (row + col) % 2 ? "rgba(222,246,245,.62)" : "rgba(194,232,232,.68)";
          ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
          ctx.strokeStyle = "rgba(86,157,166,.22)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
        }
      }

      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = "#f2ffff";
      ctx.lineWidth = 2;
      for (let i = 0; i < 15; i++) {
        const y = inset + ((i * 67 + time * 28) % (poolH + 80)) - 40;
        ctx.beginPath();
        for (let x = inset - 20; x <= width - inset + 20; x += 14) {
          const wave = Math.sin(x * 0.025 + time * 1.4 + i * 0.7) * 4;
          if (x === inset - 20) ctx.moveTo(x, y + wave); else ctx.lineTo(x, y + wave);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const floaters = [
        { x: 0.23, y: 0.42, size: 52, angle: -0.18, color: "#f5b96c", type: "otter" },
        { x: 0.72, y: 0.28, size: 43, angle: 0.4, color: "#f5eee2", type: "penguin" },
        { x: 0.64, y: 0.66, size: 58, angle: 0.15, color: "#9a8065", type: "bear" },
        { x: 0.38, y: 0.72, size: 38, angle: -0.1, color: "#91b66c", type: "frog" },
      ];

      for (const animal of floaters) {
        const driftX = Math.sin(time * 0.45 + animal.x * 8) * 8;
        const driftY = Math.cos(time * 0.38 + animal.y * 9) * 5;
        const x = inset + poolW * animal.x + driftX;
        const y = inset + poolH * animal.y + driftY;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(animal.angle + Math.sin(time * 0.3 + animal.x) * 0.07);

        ctx.beginPath();
        ctx.ellipse(0, 0, animal.size * 1.18, animal.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(88,137,143,.15)";
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(0, 0, animal.size, animal.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fillStyle = animal.type === "frog" ? "#72a86d" : "#fff8da";
        ctx.fill();
        ctx.strokeStyle = "rgba(69,128,139,.38)";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -animal.size * 0.08, animal.size * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = animal.color;
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,.78)";
        ctx.beginPath();
        ctx.arc(-animal.size * 0.18, -animal.size * 0.16, animal.size * 0.09, 0, Math.PI * 2);
        ctx.arc(animal.size * 0.18, -animal.size * 0.16, animal.size * 0.09, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4f6670";
        ctx.beginPath();
        ctx.arc(-animal.size * 0.18, -animal.size * 0.16, 2.2, 0, Math.PI * 2);
        ctx.arc(animal.size * 0.18, -animal.size * 0.16, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.age += 0.018;
        if (ripple.age > 1) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, 18 + ripple.age * 58, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(237,255,255,${(1 - ripple.age) * 0.75})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();

      ctx.strokeStyle = "rgba(239,255,255,.95)";
      ctx.lineWidth = Math.max(8, inset * 0.28);
      ctx.strokeRect(inset - 4, inset - 4, poolW + 8, poolH + 8);

      frame = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener("pointermove", pointer);
    resize();
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", pointer);
    };
  }, [interactive]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{ height }}
      aria-hidden="true"
    />
  );
}
