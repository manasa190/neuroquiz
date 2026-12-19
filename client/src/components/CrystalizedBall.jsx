import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle } from "ogl";
import "./CrystalizedBall.css";

const vertex = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = `
precision highp float;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform vec3 uColor;
uniform float uRunning;
uniform float uSize;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.,0.)), f.x), mix(hash(i + vec2(0.,1.), hash(i + vec2(1.,1.))), f.x), f.y);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / min(uResolution.x, uResolution.y);
  vec2 mouse = (uMouse * 2.0 - 1.0);
  mouse.x *= uResolution.x / uResolution.y;

  float radius = uSize * 0.43;
  vec2 mp = uv - mouse * 0.055;
  float r = length(mp);
  float angle = atan(mp.y, mp.x);

  vec3 pink = uColor;
  vec3 cyan = mix(pink, vec3(0.80,0.94,1.0), 0.42);
  vec3 deep = mix(pink, vec3(0.12,0.16,0.28), 0.38);

  float sphere = 1.0 - smoothstep(radius - 0.012, radius + 0.012, r);
  float edge = smoothstep(radius - 0.018, radius - 0.003, r) * (1.0 - smoothstep(radius - 0.003, radius + 0.012, r));

  float z = sqrt(max(0.0, radius * radius - dot(mp, mp)));
  vec3 normal = normalize(vec3(mp, z));
  vec3 lightDir = normalize(vec3(-0.38, 0.52, 0.76));
  float diffuse = 0.42 + 0.58 * max(dot(normal, lightDir), 0.0);

  float bands = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float wave = sin(angle * (3.0 + fi * 0.72) + normal.y * 5.0 + uTime * (0.42 + fi * 0.035) + fi * 0.65);
    float line = 1.0 - smoothstep(0.018, 0.045, abs(normal.y + wave * 0.055 - fi * 0.11 + 0.33));
    bands += line * (0.22 + 0.12 * sin(fi));
  }

  float turbulence = noise(normal.xy * 8.0 + uTime * 0.12);
  float interior = sphere * (0.82 + diffuse * 0.18 + bands * 0.62 + turbulence * 0.10);
  vec3 col = deep * 0.18;
  col = mix(col, mix(deep, cyan, 0.58), interior);

  vec3 highlight = vec3(1.0);
  col += highlight * pow(max(dot(normal, normalize(vec3(-0.5,0.68,0.65))), 0.0), 12.0) * 0.75 * sphere;
  col += pink * bands * 0.42 * sphere;
  col += cyan * edge * 0.9;
  col += pink * edge * 0.32;

  vec2 grid = mp * 42.0;
  vec2 cell = floor(grid);
  vec2 local = fract(grid);
  float particle = step(0.965, hash(cell));
  particle *= 1.0 - smoothstep(0.16, 0.30, length(local - 0.5));
  float fall = fract(hash(cell) + uTime * (0.025 + 0.015 * uRunning));
  vec2 pUv = mp + vec2(sin(fall * 6.28 + cell.x) * 0.012, (fall - 0.5) * 0.12);
  if (length(pUv) < radius) col += highlight * particle * (0.42 + 0.58 * sin(uTime * 2.0 + hash(cell) * 6.28));

  float rim = 1.0 - smoothstep(radius - 0.010, radius + 0.008, r);
  float outside = smoothstep(radius - 0.005, radius, r) * (1.0 - smoothstep(radius, radius + 0.075, r));
  col += cyan * outside * 0.10;
  float alpha = max(sphere, outside * 0.12);
  gl_FragColor = vec4(col * rim + col * sphere, alpha);
}
`;

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const value = parseInt(clean.length === 3 ? clean.split("").map((v) => v + v).join("") : clean, 16);
  return [(value >> 16 & 255) / 255, (value >> 8 & 255) / 255, (value & 255) / 255];
}

export default function CrystalizedBall({
  running = false,
  size = 260,
  paused = false,
  color = "#F25BD0",
  preset = "plasma",
  interactive = true,
  children,
  className = "",
  style,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(window.devicePixelRatio || 1, 2) });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.canvas.setAttribute("aria-hidden", "true");
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    container.appendChild(gl.canvas);

    const mouse = [0.5, 0.5];
    const uniforms = {
      uResolution: { value: [1, 1] },
      uMouse: { value: mouse },
      uTime: { value: 0 },
      uColor: { value: preset === "frost" ? [0.75, 0.90, 1] : hexToRgb(color) },
      uRunning: { value: 0 },
      uSize: { value: typeof size === "number" && size <= 1.5 ? size : 0.7 },
    };

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height));
      uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height];
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    const onMove = (event) => {
      if (!interactive) return;
      const rect = container.getBoundingClientRect();
      mouse[0] = (event.clientX - rect.left) / rect.width;
      mouse[1] = 1 - (event.clientY - rect.top) / rect.height;
    };
    container.addEventListener("pointermove", onMove);

    let raf = 0;
    const start = performance.now();
    const draw = (now) => {
      uniforms.uTime.value = paused ? uniforms.uTime.value : (now - start) * 0.001;
      uniforms.uRunning.value = running ? 1 : 0;
      renderer.render({ scene: mesh });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      container.removeEventListener("pointermove", onMove);
      if (gl.canvas.parentNode) gl.canvas.parentNode.removeChild(gl.canvas);
    };
  }, [running, paused, size, color, preset, interactive]);

  const isRelativeSize = typeof size === "number" && size <= 1.5;
  const finalStyle = {
    width: isRelativeSize ? "100%" : `${size}px`,
    height: isRelativeSize ? "100%" : `${size}px`,
    borderRadius: isRelativeSize ? 0 : "50%",
    ...style,
  };

  return (
    <div ref={containerRef} className={`crystalized-ball ${className}`} style={finalStyle}>
      {children && <div className="crystalized-ball-content">{children}</div>}
    </div>
  );
}
