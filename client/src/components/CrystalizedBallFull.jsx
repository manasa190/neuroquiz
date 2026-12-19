import { useEffect, useRef } from "react";
import "./CrystalizedBall.css";

export default function CrystalizedBallFull({
  running = false,
  paused = false,
  size = 0.7,
  interactive = true,
  children,
  className = "",
  style,
}) {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let start = performance.now();

    const seeded = (seed) => {
      let value = seed >>> 0;
      return () => {
        value = (value + 0x6d2b79f5) >>> 0;
        let n = value;
        n = Math.imul(n ^ (n >>> 15), n | 1);
        n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
        return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
      };
    };

    const random = seeded(9137);
    const particles = Array.from({ length: 520 }, (_, i) => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.86;
      return {
        angle,
        radius,
        size: 0.6 + random() * 1.7,
        phase: random() * Math.PI * 2,
        speed: 0.25 + random() * 0.75,
        index: i,
      };
    });

    const onMove = (event) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      pointerRef.current = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
        active: true,
      };
    };
    const onLeave = () => { pointerRef.current.active = false; };
    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);

    const draw = (now) => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const ballRadius = Math.min(width, height) * Math.min(0.49, Math.max(0.38, size * 0.7));
      const time = paused ? 0 : (now - start) * 0.001;
      const pointer = pointerRef.current;
      const pullX = pointer.active ? (pointer.x - 0.5) * ballRadius * 0.12 : 0;
      const pullY = pointer.active ? (pointer.y - 0.5) * ballRadius * 0.12 : 0;

      ctx.save();

      const outerGlow = ctx.createRadialGradient(cx, cy, ballRadius * 0.42, cx, cy, ballRadius * 1.28);
      outerGlow.addColorStop(0, "rgba(255,255,255,0.12)");
      outerGlow.addColorStop(0.72, "rgba(179,203,226,0.20)");
      outerGlow.addColorStop(1, "rgba(179,203,226,0)");
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, ballRadius * 1.28, 0, Math.PI * 2);
      ctx.fill();

      const sphere = ctx.createRadialGradient(
        cx - ballRadius * 0.28 + pullX,
        cy - ballRadius * 0.34 + pullY,
        ballRadius * 0.04,
        cx,
        cy,
        ballRadius,
      );
      sphere.addColorStop(0, "rgba(255,255,255,0.92)");
      sphere.addColorStop(0.32, "rgba(232,239,247,0.78)");
      sphere.addColorStop(0.68, "rgba(190,207,226,0.52)");
      sphere.addColorStop(0.88, "rgba(171,194,218,0.68)");
      sphere.addColorStop(1, "rgba(255,255,255,0.82)");

      ctx.beginPath();
      ctx.arc(cx, cy, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = sphere;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, ballRadius * 0.985, 0, Math.PI * 2);
      ctx.clip();

      const haze = ctx.createRadialGradient(cx, cy + ballRadius * 0.15, 0, cx, cy, ballRadius);
      haze.addColorStop(0, "rgba(255,255,255,0.12)");
      haze.addColorStop(0.48, "rgba(184,203,225,0.08)");
      haze.addColorStop(1, "rgba(255,255,255,0.04)");
      ctx.fillStyle = haze;
      ctx.fillRect(cx - ballRadius, cy - ballRadius, ballRadius * 2, ballRadius * 2);

      const strandCount = 8;
      for (let strand = 0; strand < strandCount; strand++) {
        const offset = (strand / strandCount) * Math.PI * 2;
        ctx.beginPath();
        for (let step = 0; step <= 180; step++) {
          const angle = (step / 180) * Math.PI * 2;
          const wobble = Math.sin(angle * (3 + strand % 4) + time * (running ? 0.72 : 0.26) + offset) * ballRadius * (0.018 + (strand % 3) * 0.006);
          const radius = ballRadius * (0.72 + (strand % 5) * 0.025) + wobble;
          const turn = time * (running ? 0.035 : 0.012) * (strand % 2 ? -1 : 1);
          const x = cx + Math.cos(angle + turn + offset * 0.08) * radius;
          const y = cy + Math.sin(angle + turn + offset * 0.08) * radius;
          if (step === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = strand % 3 === 0
          ? "rgba(105,139,174,0.20)"
          : "rgba(255,255,255,0.34)";
        ctx.lineWidth = strand % 3 === 0 ? 1.25 : 0.8;
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i];
        const pulse = 0.45 + 0.55 * Math.sin(time * particle.speed * 2 + particle.phase);
        let travel = particle.radius;
        if (running) travel = (particle.radius + time * particle.speed * 0.018) % 0.88;
        const angle = particle.angle + time * (running ? 0.055 : 0.018) * (i % 2 ? 1 : -1);
        const wobbleX = Math.sin(time * 0.7 + particle.phase) * ballRadius * 0.012;
        const wobbleY = Math.cos(time * 0.55 + particle.phase) * ballRadius * 0.012;
        const x = cx + Math.cos(angle) * ballRadius * travel + wobbleX;
        const y = cy + Math.sin(angle) * ballRadius * travel + wobbleY;

        if (Math.hypot(x - cx, y - cy) < ballRadius * 0.92) {
          ctx.globalAlpha = 0.28 + pulse * 0.62;
          ctx.fillStyle = i % 9 === 0 ? "rgba(130,160,194,0.72)" : "rgba(255,255,255,0.92)";
          ctx.beginPath();
          ctx.arc(x, y, particle.size * (0.8 + pulse * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (running) {
        for (let i = 0; i < 7; i++) {
          const arcAngle = (time * (0.12 + i * 0.006) + i * 0.88) % (Math.PI * 2);
          ctx.beginPath();
          ctx.arc(cx, cy, ballRadius * (0.84 + i * 0.018), arcAngle, arcAngle + 0.14 + i * 0.018);
          ctx.strokeStyle = i % 2 ? "rgba(255,255,255,0.72)" : "rgba(139,170,202,0.62)";
          ctx.lineWidth = 1.2 + (i % 3);
          ctx.stroke();
        }
      }

      ctx.restore();

      const rim = ctx.createLinearGradient(cx - ballRadius, cy - ballRadius, cx + ballRadius, cy + ballRadius);
      rim.addColorStop(0, "rgba(255,255,255,0.96)");
      rim.addColorStop(0.45, "rgba(255,255,255,0.52)");
      rim.addColorStop(1, "rgba(144,174,205,0.78)");
      ctx.beginPath();
      ctx.arc(cx, cy, ballRadius, 0, Math.PI * 2);
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, ballRadius - 5, Math.PI * 1.05, Math.PI * 1.62);
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [running, paused, size, interactive]);

  return (
    <div
      ref={containerRef}
      className={`crystalized-ball crystalized-ball-full ${className}`.trim()}
      style={style}
    >
      {children && <div className="crystalized-ball-content">{children}</div>}
    </div>
  );
}
